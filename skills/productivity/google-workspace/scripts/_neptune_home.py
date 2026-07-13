"""Resolve NEPTUNE_HOME for standalone skill scripts.

Skill scripts may run outside the Neptune process (e.g. system Python,
nix env, CI) where ``neptune_constants`` is not importable.  This module
provides the same ``get_neptune_home()`` and ``display_neptune_home()``
contracts as ``neptune_constants`` without requiring it on ``sys.path``.

When ``neptune_constants`` IS available it is used directly so that any
future enhancements (profile resolution, Docker detection, etc.) are
picked up automatically.  The fallback path replicates the core logic
from ``neptune_constants.py`` using only the stdlib.

All scripts under ``google-workspace/scripts/`` should import from here
instead of duplicating the ``NEPTUNE_HOME = Path(os.getenv(...))`` pattern.
"""

from __future__ import annotations

import os
from pathlib import Path

try:
    from neptune_constants import display_neptune_home as display_neptune_home
    from neptune_constants import get_neptune_home as get_neptune_home
except (ModuleNotFoundError, ImportError):

    def get_neptune_home() -> Path:
        """Return the Neptune home directory (default: ~/.neptune).

        Mirrors ``neptune_constants.get_neptune_home()``."""
        val = os.environ.get("NEPTUNE_HOME", "").strip()
        return Path(val) if val else Path.home() / ".neptune"

    def display_neptune_home() -> str:
        """Return a user-friendly ``~/``-shortened display string.

        Mirrors ``neptune_constants.display_neptune_home()``."""
        home = get_neptune_home()
        try:
            return "~/" + str(home.relative_to(Path.home()))
        except ValueError:
            return str(home)
