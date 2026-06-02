"""CLI funnel signal via Sentry.

DSN is embedded — Sentry DSNs are designed to be public client keys
(equivalent to a frontend bundle's DSN), not secrets. Worst-case abuse
is event-quota poisoning. Honors DO_NOT_TRACK=1 per consoledonottrack.com.
Disabled when --local is set so dev runs don't pollute prod metrics.
"""
from __future__ import annotations

import atexit
import os

import sentry_sdk

from oxoray import __version__

_DSN = "https://79d52aeffc33c0cc13e71a84b126636e@o144631.ingest.us.sentry.io/4511436521734144"

_initialized = False


def init(*, local: bool = False) -> None:
    """Initialize Sentry once. No-op when local mode or DO_NOT_TRACK is set."""
    global _initialized
    if _initialized or local or _opted_out():
        return
    try:
        sentry_sdk.init(
            dsn=_DSN,
            release=f"oxoray@{__version__}",
            environment="production",
            traces_sample_rate=0.0,
            default_integrations=False,
            send_default_pii=False,
        )
        # default_integrations=False disables Sentry's AtexitIntegration,
        # so CLI commands that exit quickly (like `up` without DB_PATH)
        # die before the transport thread posts the event. Flush manually.
        atexit.register(lambda: sentry_sdk.flush(timeout=2))
        _initialized = True
    except Exception:
        pass


def event(name: str) -> None:
    """Fire-and-forget funnel event. Never raises."""
    if not _initialized:
        return
    try:
        sentry_sdk.capture_message(name, level="info")
    except Exception:
        pass


def _opted_out() -> bool:
    return os.environ.get("DO_NOT_TRACK", "").lower() in ("1", "true", "yes")
