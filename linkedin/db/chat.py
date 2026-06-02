import logging


logger = logging.getLogger(__name__)


def _get_lead_and_ct(public_identifier: str):
    """Return (lead, content_type) for a public identifier."""
    from django.contrib.contenttypes.models import ContentType
    from crm.models import Lead

    lead = Lead.objects.get(public_identifier=public_identifier)
    ct = ContentType.objects.get_for_model(lead)
    return lead, ct


def sync_conversation(session, public_identifier: str) -> list[dict]:
    """Fetch messages from Voyager API and upsert into ChatMessage.

    Returns messages as a list of {sender, text, timestamp, is_outgoing} dicts
    from the DB (always the source of truth after sync). Newly-synced messages
    are also folded into the campaign Deal's `chat_summary` (mem0-style facts).
    """
    lead, ct = _get_lead_and_ct(public_identifier)
    new_messages = _sync_from_api(session, public_identifier, lead, ct)
    _update_deal_chat_summary(session, lead, new_messages)

    return _read_from_db(public_identifier)


def _update_deal_chat_summary(session, lead, new_messages):
    """Fold newly-synced ChatMessages into the campaign Deal's chat_summary."""
    if not new_messages:
        return
    from crm.models import Deal
    from linkedin.db.summaries import update_chat_summary

    deal = Deal.objects.filter(lead=lead, campaign__in=session.campaigns).first()
    if not deal:
        return
    update_chat_summary(deal, new_messages)


def _sync_from_api(session, public_identifier: str, lead, ct) -> list:
    """Fetch messages from Voyager API and upsert into DB.

    Returns the list of newly-created ``ChatMessage`` rows (in arrival order),
    so callers can incrementally update derived caches like ``chat_summary``.
    """
    from chat.models import ChatMessage
    from linkedin.actions.conversations import (
        find_conversation_urn, find_conversation_urn_via_navigation, parse_message_element,
    )
    from linkedin.api.client import PlaywrightLinkedinAPI
    from linkedin.api.messaging import fetch_messages

    session.ensure_browser()
    api = PlaywrightLinkedinAPI(session=session)

    target_urn = lead.get_urn(session)
    mailbox_urn = session.self_profile["urn"]

    # Find conversation URN
    conversation_urn = find_conversation_urn(api, target_urn, mailbox_urn)
    if not conversation_urn:
        conversation_urn = find_conversation_urn_via_navigation(session, target_urn)
    if not conversation_urn:
        logger.debug("sync: no conversation found for %s", public_identifier)
        return []

    # Fetch messages
    raw = fetch_messages(api, conversation_urn)
    elements = raw.get("data", {}).get("messengerMessagesBySyncToken", {}).get("elements", [])

    self_urn = session.self_profile["urn"]
    new_messages: list = []

    for msg in elements:
        parsed = parse_message_element(msg)
        if not parsed or not parsed["entityUrn"]:
            continue

        is_outgoing = parsed["sender_host_urn"] == self_urn

        # Upsert by linkedin_urn
        obj, created = ChatMessage.objects.update_or_create(
            linkedin_urn=parsed["entityUrn"],
            defaults={
                "content_type": ct,
                "object_id": lead.pk,
                "content": parsed["text"],
                "is_outgoing": is_outgoing,
                "owner": session.django_user,
                **({"creation_date": parsed["delivered_at"]} if parsed["delivered_at"] else {}),
            },
        )
        if created:
            new_messages.append(obj)
            logger.debug("sync: new message from %s for %s", parsed["sender_name"], public_identifier)

    # Sort new messages chronologically so the LLM sees them in order.
    new_messages.sort(key=lambda m: m.creation_date or m.pk)
    logger.debug("sync: processed %d messages for %s (%d new)",
                 len(elements), public_identifier, len(new_messages))
    return new_messages


def _read_from_db(public_identifier: str) -> list[dict]:
    """Read all ChatMessages for a lead, sorted chronologically."""
    from chat.models import ChatMessage

    lead, ct = _get_lead_and_ct(public_identifier)
    lead_name = lead.public_identifier or "them"

    messages = ChatMessage.objects.filter(
        content_type=ct, object_id=lead.pk,
    ).select_related("owner").order_by("creation_date")

    result = []
    for msg in messages:
        if not msg.content:
            continue
        if msg.is_outgoing:
            owner = msg.owner
            sender = f"{owner.first_name or ''} {owner.last_name or ''}".strip() if owner else "me"
        else:
            sender = lead_name
        result.append({
            "sender": sender or "me",
            "text": msg.content,
            "timestamp": msg.creation_date.strftime("%Y-%m-%d %H:%M") if msg.creation_date else "",
            "is_outgoing": msg.is_outgoing,
        })
    return result


def sync_recent_messages(session) -> None:
    """Poll recent conversations from Voyager API, sync them, and enqueue follow-ups if new messages exist."""
    from linkedin.api.client import PlaywrightLinkedinAPI
    from linkedin.api.messaging import fetch_conversations
    from crm.models import Lead, Deal
    from linkedin.tasks.scheduler import enqueue_follow_up

    session.ensure_browser()
    api = PlaywrightLinkedinAPI(session=session)
    try:
        mailbox_urn = session.self_profile["urn"]
        raw = fetch_conversations(api, mailbox_urn)
        elements = raw.get("data", {}).get("messengerConversationsBySyncToken", {}).get("elements", [])
    except Exception as e:
        logger.warning("sync_recent_messages: failed to fetch recent conversations: %s", e)
        return

    for conv in elements:
        for p in conv.get("conversationParticipants", []):
            target_urn = p.get("hostIdentityUrn")
            if not target_urn or target_urn == mailbox_urn:
                continue

            # Find or create matching lead in CRM for "reply to all"
            lead = Lead.objects.filter(urn=target_urn).first()
            if not lead:
                try:
                    profile_url = p.get("participantType", {}).get("member", {}).get("profileUrl", "")
                    pub_id = profile_url.rstrip("/").split("/")[-1] if profile_url else target_urn.split(":")[-1]
                    if not pub_id:
                        continue
                    lead = Lead.objects.create(
                        urn=target_urn,
                        public_identifier=pub_id,
                        linkedin_url=f"https://www.linkedin.com/in/{pub_id}/"
                    )
                    logger.info("sync_recent_messages: Created new Lead for %s to enable auto-reply", pub_id)
                except Exception as e:
                    logger.warning("sync_recent_messages: Failed to auto-create Lead for %s: %s", target_urn, e)
                    continue

            # Find deal associated with the lead across any of this session's campaigns
            deal = Deal.objects.filter(lead=lead, campaign__in=session.campaigns).first()
            if not deal:
                if not session.campaigns:
                    continue
                try:
                    from linkedin.enums import ProfileState
                    deal = Deal.objects.create(
                        lead=lead,
                        campaign=session.campaigns[0],
                        state=ProfileState.CONNECTED.value, # assume connected since we are messaging
                    )
                    logger.info("sync_recent_messages: Created new Deal for %s in campaign %s", lead.public_identifier, deal.campaign_id)
                except Exception as e:
                    logger.warning("sync_recent_messages: Failed to auto-create Deal for %s: %s", lead.public_identifier, e)
                    continue

            try:
                # Sync conversation
                new_messages = _sync_from_api(session, lead.public_identifier, lead, _get_lead_and_ct(lead.public_identifier)[1])
                # Check if there are new incoming messages
                has_new_incoming = any(not msg.is_outgoing for msg in new_messages)
                if has_new_incoming:
                    logger.info("sync_recent_messages: New incoming message from %s! Enqueueing immediate follow-up.", lead.public_identifier)
                    enqueue_follow_up(deal.campaign_id, lead.public_identifier, delay_seconds=0)
            except Exception as e:
                logger.warning("sync_recent_messages: failed to sync conversation for %s: %s", lead.public_identifier, e)
