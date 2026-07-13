"""Tests for the strict gateway command-line matcher.

Regression guard for the Windows ``lucifer gateway restart`` silent-outage bug:
the previous loose substring match (``"... gateway" in cmdline``) false-matched
``gateway status``/``dashboard`` siblings and unrelated processes such as
``python -m tui_gateway``, which let ``restart()`` race a still-draining old
process and ``status``/``start`` report false positives.
"""

from __future__ import annotations

import pytest

from gateway.status import (
    looks_like_gateway_command_line as matches,
    looks_like_gateway_runtime_command_line as matches_runtime,
)


ACCEPT = [
    "pythonw.exe -m lucifer_cli.main gateway run",
    r"C:\Users\me\lucifer\venv\Scripts\pythonw.exe -m lucifer_cli.main gateway run",
    "python -m lucifer_cli.main --profile work gateway run",
    "python -m lucifer_cli.main gateway run --replace",
    "python -m lucifer_cli/main.py gateway run",
    "python gateway/run.py",
    "lucifer-gateway.exe",
    "lucifer gateway",          # bare `lucifer gateway` defaults to run
    "lucifer gateway run",
    # profile selector AFTER the `gateway` token (argv is profile-position
    # agnostic — _apply_profile_override strips --profile/-p anywhere)
    "lucifer gateway --profile work run",
    "python -m lucifer_cli.main gateway -p work run",
    "lucifer gateway --profile=work run",
    # a profile literally NAMED "gateway"
    "lucifer -p gateway gateway run",
    "python -m lucifer_cli.main --profile gateway gateway run",
    # quoted Windows paths with spaces (shlex-aware tokenization)
    r'"C:\Program Files\Lucifer\lucifer-gateway.exe"',
    r'"C:\Program Files\Lucifer\gateway\run.py" run',
    r'"C:\Program Files\Py\pythonw.exe" -m lucifer_cli.main gateway run',
]

REJECT = [
    "python -m tui_gateway",                              # unrelated module
    "python -m lucifer_cli.main gateway status",           # other subcommand
    "python -m lucifer_cli.main gateway restart",
    "python -m lucifer_cli.main gateway stop",
    "python -m lucifer_cli.main --profile x dashboard",    # non-gateway subcommand
    "some random python -m mygateway thing",
    "",
    None,
]


@pytest.mark.parametrize("cmd", ACCEPT)
def test_accepts_real_gateway_run(cmd):
    assert matches(cmd) is True


@pytest.mark.parametrize("cmd", REJECT)
def test_rejects_non_gateway_run(cmd):
    assert matches(cmd) is False


def test_runtime_matcher_accepts_no_supervisor_restart_process():
    assert matches("python -m lucifer_cli.main gateway restart") is False
    assert matches_runtime("python -m lucifer_cli.main gateway restart") is True
    assert matches_runtime("python -m lucifer_cli.main gateway status") is False
