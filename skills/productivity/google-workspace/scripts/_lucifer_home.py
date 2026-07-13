"""Resolve LUCIFER_HOME for standalone skill scripts.

Skill scripts may run outside the Lucifer process (e.g. system Python,
nix env, CI) where ``lucifer_constants`` is not importable.  This module
provides the same ``get_lucifer_home()`` and ``display_lucifer_home()``
contracts as ``lucifer_constants`` without requiring it on ``sys.path``.

When ``lucifer_constants`` IS available it is used directly so that any
future enhancements (profile resolution, Docker detection, etc.) are
picked up automatically.  The fallback path replicates the core logic
from ``lucifer_constants.py`` using only the stdlib.

All scripts under ``google-workspace/scripts/`` should import from here
instead of duplicating the ``LUCIFER_HOME = Path(os.getenv(...))`` pattern.
"""

from __future__ import annotations

import os
from pathlib import Path

try:
    from lucifer_constants import display_lucifer_home as display_lucifer_home
    from lucifer_constants import get_lucifer_home as get_lucifer_home
except (ModuleNotFoundError, ImportError):

    def get_lucifer_home() -> Path:
        """Return the Lucifer home directory (default: ~/.lucifer).

        Mirrors ``lucifer_constants.get_lucifer_home()``."""
        val = os.environ.get("LUCIFER_HOME", "").strip()
        return Path(val) if val else Path.home() / ".lucifer"

    def display_lucifer_home() -> str:
        """Return a user-friendly ``~/``-shortened display string.

        Mirrors ``lucifer_constants.display_lucifer_home()``."""
        home = get_lucifer_home()
        try:
            return "~/" + str(home.relative_to(Path.home()))
        except ValueError:
            return str(home)
