# linkedin/logging.py
"""Centralized logging configuration with colored output and startup banner."""
from __future__ import annotations

import logging
import sys

from termcolor import colored

# ── Banner ──────────────────────────────────────────────────────────

BANNER = r"""
   ____  _  ______  ____  ___  __  __
  / __ \| |/ / __ \/ __ \/   | \ \/ /
 / /  / /   / /  / / /_/ / /| |  \  / 
/ /__/ /   / /__/ / _, _/ ___ |  / /  
\____//_/|_\____//_/ |_/_/  |_| /_/   
"""


def print_banner():
    """Print the OXORAY startup banner in bold cyan."""
    sys.stdout.write(colored(BANNER, "cyan", attrs=["bold"]))
    sys.stdout.write("\n")
    sys.stdout.flush()


# ── Colored formatter ───────────────────────────────────────────────

_LEVEL_COLORS = {
    logging.DEBUG: ("dark_grey", []),
    logging.INFO: (None, []),
    logging.WARNING: ("yellow", ["bold"]),
    logging.ERROR: ("red", ["bold"]),
    logging.CRITICAL: ("red", ["bold", "underline"]),
}

_LEVEL_LABELS = {
    logging.DEBUG: "DBG",
    logging.INFO: "INF",
    logging.WARNING: "WRN",
    logging.ERROR: "ERR",
    logging.CRITICAL: "CRT",
}


class ColoredFormatter(logging.Formatter):
    """Compact colored formatter: ``[LVL] message``."""

    def format(self, record: logging.LogRecord) -> str:
        msg = super().format(record)
        color, attrs = _LEVEL_COLORS.get(record.levelno, (None, []))
        label = _LEVEL_LABELS.get(record.levelno, "???")
        prefix = colored(f"[{label}]", color, attrs=attrs) if color else f"[{label}]"
        return f"{prefix} {msg}"


# ── Public API ──────────────────────────────────────────────────────

SILENCED_LOGGERS = (
    "urllib3", "httpx", "pydantic_ai", "openai", "playwright",
    "httpcore", "fastembed", "huggingface_hub", "filelock", "asyncio",
)


def configure_logging(level: int = logging.DEBUG):
    """Configure root logger with colored output and silence noisy libraries."""
    import os
    from linkedin.conf import ROOT_DIR
    
    root = logging.getLogger()
    root.handlers.clear()

    # Console Handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setFormatter(ColoredFormatter("%(message)s"))
    console_handler.setLevel(level)
    root.addHandler(console_handler)
    
    # File Handler
    log_dir = ROOT_DIR / "data"
    log_dir.mkdir(exist_ok=True)
    file_handler = logging.FileHandler(log_dir / "engine.log")
    
    # We can strip ansi codes from the file log, or just use the same formatter
    # ColoredFormatter writes ANSI escape sequences, so we should make a plain formatter for the file
    class PlainFormatter(logging.Formatter):
        def format(self, record: logging.LogRecord) -> str:
            msg = logging.Formatter.format(self, record)
            label = _LEVEL_LABELS.get(record.levelno, "???")
            return f"[{label}] {msg}"
            
    file_handler.setFormatter(PlainFormatter("%(message)s"))
    file_handler.setLevel(level)
    root.addHandler(file_handler)

    root.setLevel(level)

    for name in SILENCED_LOGGERS:
        logging.getLogger(name).setLevel(logging.WARNING)
