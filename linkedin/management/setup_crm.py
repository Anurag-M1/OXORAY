#!/usr/bin/env python
"""
Bootstrap script for initial CRM data.

Ensures the default Site exists.
Idempotent — safe to run multiple times.
"""
import logging

logger = logging.getLogger(__name__)

DEFAULT_CAMPAIGN_NAME = "LinkedIn Outreach"


def setup_crm():
    from django.contrib.sites.models import Site
    from linkedin.api_views import get_default_user_and_profile

    # Ensure default Site exists
    Site.objects.get_or_create(id=1, defaults={"domain": "localhost", "name": "localhost"})

    # Auto-seed the default user, profile, config, and campaign from .env
    get_default_user_and_profile()

    logger.debug("CRM setup complete.")
