# linkedin/pipeline/pool.py
"""Candidate selection — seed profiles (QUALIFIED Deals) first, then undiscovered."""
from __future__ import annotations

import logging

from linkedin.enums import ProfileState

logger = logging.getLogger(__name__)


def find_candidate(session, qualifier) -> dict | None:
    """Return the next candidate eligible for connection.

    As per user request, we restrict the engine to ONLY visit profiles 
    uploaded via CSV (seed profiles). We skip autonomous discovery.
    We return the first QUALIFIED lead without ranking it so we don't
    trigger expensive lazy profile scrapes for the entire list.
    """
    from crm.models import Deal, Lead

    campaign = session.campaign

    # Seed profiles: QUALIFIED Deals in this campaign (ready to connect)
    seed_lead = Lead.objects.filter(
        pk__in=Deal.objects.filter(campaign=campaign, state=ProfileState.QUALIFIED).values("lead_id"),
        disqualified=False
    ).first()

    if seed_lead:
        return seed_lead.to_profile_dict()

    # If no more seed leads are available, we stop.
    # We explicitly do not fall back to undiscovered leads.
    return None
