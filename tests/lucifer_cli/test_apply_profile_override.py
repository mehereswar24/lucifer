"""Regression tests for _apply_profile_override LUCIFER_HOME guard (issue #22502).

When LUCIFER_HOME is set to the lucifer root (e.g. systemd hardcodes
LUCIFER_HOME=/root/.lucifer), _apply_profile_override must still read
active_profile and update LUCIFER_HOME to the profile directory.

When LUCIFER_HOME is already a profile directory (.../profiles/<name>),
_apply_profile_override must trust it and return without re-reading
active_profile (child-process inheritance contract).
"""

from __future__ import annotations

import os
import sys
from pathlib import Path
from types import SimpleNamespace



def _run_apply_profile_override(
    tmp_path, monkeypatch, *, lucifer_home: str | None, active_profile: str | None,
    argv: list[str] | None = None,
):
    """Run _apply_profile_override in isolation.

    Returns the value of os.environ["LUCIFER_HOME"] after the call,
    or None if unset.
    """
    lucifer_root = tmp_path / ".lucifer"
    lucifer_root.mkdir(parents=True, exist_ok=True)

    if active_profile is not None:
        (lucifer_root / "active_profile").write_text(active_profile)

    if active_profile and active_profile != "default":
        (lucifer_root / "profiles" / active_profile).mkdir(parents=True, exist_ok=True)

    monkeypatch.setattr(Path, "home", lambda: tmp_path)
    if lucifer_home is not None:
        monkeypatch.setenv("LUCIFER_HOME", lucifer_home)
    else:
        monkeypatch.delenv("LUCIFER_HOME", raising=False)

    monkeypatch.setattr(sys, "argv", argv or ["lucifer", "gateway", "start"])

    from lucifer_cli.main import _apply_profile_override
    _apply_profile_override()

    return os.environ.get("LUCIFER_HOME")


class TestApplyProfileOverrideLuciferHomeGuard:
    """Regression guard for issue #22502.

    Verifies that LUCIFER_HOME pointing to the lucifer root does NOT suppress
    the active_profile check, while LUCIFER_HOME already pointing to a
    profile directory IS trusted as-is.
    """

    def test_lucifer_home_at_root_with_active_profile_is_redirected(
        self, tmp_path, monkeypatch
    ):
        """LUCIFER_HOME=/root/.lucifer + active_profile=coder must redirect
        LUCIFER_HOME to .../profiles/coder.

        Bug scenario from #22502: systemd sets LUCIFER_HOME to the lucifer root
        and the user switches to a profile via `lucifer profile use`.
        Before the fix, the guard returned early and active_profile was ignored.
        """
        lucifer_root = tmp_path / ".lucifer"
        lucifer_root.mkdir(parents=True, exist_ok=True)

        result = _run_apply_profile_override(
            tmp_path,
            monkeypatch,
            lucifer_home=str(lucifer_root),
            active_profile="coder",
        )

        assert result is not None, "LUCIFER_HOME must be set after profile redirect"
        assert "profiles" in result, (
            f"Expected LUCIFER_HOME to point into profiles/ dir, got: {result!r}"
        )
        assert result.endswith("coder"), (
            f"Expected LUCIFER_HOME to end with 'coder', got: {result!r}"
        )

    def test_lucifer_home_already_profile_dir_is_trusted(self, tmp_path, monkeypatch):
        """LUCIFER_HOME=.../profiles/coder must not be overridden even when
        active_profile says something different.

        Preserves the child-process inheritance contract: a subprocess spawned
        with LUCIFER_HOME already set to a specific profile must stay in that
        profile.
        """
        lucifer_root = tmp_path / ".lucifer"
        profile_dir = lucifer_root / "profiles" / "coder"
        profile_dir.mkdir(parents=True, exist_ok=True)

        (lucifer_root / "active_profile").write_text("other")

        monkeypatch.setattr(Path, "home", lambda: tmp_path)
        monkeypatch.setenv("LUCIFER_HOME", str(profile_dir))
        monkeypatch.setattr(sys, "argv", ["lucifer", "gateway", "start"])

        from lucifer_cli.main import _apply_profile_override
        _apply_profile_override()

        assert os.environ.get("LUCIFER_HOME") == str(profile_dir), (
            "LUCIFER_HOME must remain unchanged when already pointing to a profile dir"
        )

    def test_lucifer_home_unset_reads_active_profile(self, tmp_path, monkeypatch):
        """Classic case: LUCIFER_HOME unset + active_profile=coder must set
        LUCIFER_HOME to the profile directory (existing behaviour must not regress).
        """
        result = _run_apply_profile_override(
            tmp_path,
            monkeypatch,
            lucifer_home=None,
            active_profile="coder",
        )

        assert result is not None
        assert "coder" in result

    def test_sudo_explicit_profile_resolves_invoking_users_profile(self, tmp_path, monkeypatch):
        """sudo elias ... should resolve `-p elias` under SUDO_USER, not root."""
        root_home = tmp_path / "root"
        user_home = tmp_path / "home" / "lucifer"
        profile_dir = user_home / ".lucifer" / "profiles" / "elias"
        profile_dir.mkdir(parents=True, exist_ok=True)
        (root_home / ".lucifer").mkdir(parents=True, exist_ok=True)

        monkeypatch.setattr(Path, "home", lambda: root_home)
        monkeypatch.setenv("SUDO_USER", "lucifer")
        monkeypatch.delenv("LUCIFER_HOME", raising=False)
        monkeypatch.setattr(os, "geteuid", lambda: 0, raising=False)
        monkeypatch.setattr(sys, "argv", ["lucifer", "-p", "elias", "gateway", "install", "--system"])

        import pwd

        monkeypatch.setattr(pwd, "getpwnam", lambda name: SimpleNamespace(pw_dir=str(user_home)))

        from lucifer_cli.main import _apply_profile_override
        _apply_profile_override()

        assert os.environ.get("LUCIFER_HOME") == str(profile_dir)
        assert sys.argv == ["lucifer", "gateway", "install", "--system"]

    def test_lucifer_home_unset_default_profile_no_redirect(self, tmp_path, monkeypatch):
        """active_profile=default must not redirect LUCIFER_HOME."""
        lucifer_root = tmp_path / ".lucifer"
        lucifer_root.mkdir(parents=True, exist_ok=True)

        monkeypatch.setattr(Path, "home", lambda: tmp_path)
        monkeypatch.delenv("LUCIFER_HOME", raising=False)
        monkeypatch.setattr(sys, "argv", ["lucifer", "gateway", "start"])
        (lucifer_root / "active_profile").write_text("default")

        from lucifer_cli.main import _apply_profile_override
        _apply_profile_override()

        assert os.environ.get("LUCIFER_HOME") is None

    def test_subcommand_profile_flag_is_not_consumed(self, tmp_path, monkeypatch):
        """Command argv flags named --profile must stay with that command.

        Docker Desktop's MCP Toolkit uses `docker mcp gateway run --profile ...`.
        When that argv is passed through `lucifer mcp add --args`, the early
        profile pre-parser must not interpret the Docker profile as a Lucifer
        profile.
        """
        lucifer_root = tmp_path / ".lucifer"
        lucifer_root.mkdir(parents=True, exist_ok=True)
        argv = [
            "lucifer",
            "mcp",
            "add",
            "docker-research",
            "--command",
            "docker",
            "--args",
            "mcp",
            "gateway",
            "run",
            "--profile",
            "research",
        ]

        monkeypatch.setattr(Path, "home", lambda: tmp_path)
        monkeypatch.delenv("LUCIFER_HOME", raising=False)
        monkeypatch.setattr(sys, "argv", list(argv))

        from lucifer_cli.main import _apply_profile_override
        _apply_profile_override()

        assert os.environ.get("LUCIFER_HOME") is None
        assert sys.argv == argv

    def test_profile_after_chat_subcommand_is_still_consumed(self, tmp_path, monkeypatch):
        """Profile flags historically work after normal Lucifer subcommands."""
        result = _run_apply_profile_override(
            tmp_path,
            monkeypatch,
            lucifer_home=None,
            active_profile="coder",
            argv=["lucifer", "chat", "-p", "coder", "-q", "hello"],
        )

        assert result is not None
        assert result.endswith("coder")
        assert sys.argv == ["lucifer", "chat", "-q", "hello"]

    def test_top_level_profile_after_value_flag_is_consumed(self, tmp_path, monkeypatch):
        """Top-level --profile still works after other top-level value flags."""
        result = _run_apply_profile_override(
            tmp_path,
            monkeypatch,
            lucifer_home=None,
            active_profile="coder",
            argv=["lucifer", "-m", "gpt-5", "--profile", "coder", "chat"],
        )

        assert result is not None
        assert result.endswith("coder")
        assert sys.argv == ["lucifer", "-m", "gpt-5", "chat"]

    def test_top_level_profile_after_continue_flag_is_consumed(self, tmp_path, monkeypatch):
        """--continue has an optional value, so a following --profile is a flag."""
        result = _run_apply_profile_override(
            tmp_path,
            monkeypatch,
            lucifer_home=None,
            active_profile="coder",
            argv=["lucifer", "--continue", "--profile", "coder"],
        )

        assert result is not None
        assert result.endswith("coder")
        assert sys.argv == ["lucifer", "--continue"]


class TestSupervisedChildIgnoresStickyProfile:
    """The reserved default gateway s6 slot must not follow active_profile.

    Inside the Docker s6 image the ``gateway-default`` service slot runs a
    bare ``lucifer gateway run`` (no ``-p``) to mean "the root LUCIFER_HOME
    profile". The run-script exports ``LUCIFER_S6_SUPERVISED_CHILD=1``.
    Without a guard, ``_apply_profile_override`` would read the sticky
    ``active_profile`` file (set by e.g. the dashboard profile switcher) and
    redirect the reserved default gateway into that profile — producing a
    duplicate gateway for the active profile and no real default gateway.
    """

    def test_supervised_child_does_not_follow_active_profile(
        self, tmp_path, monkeypatch
    ):
        """LUCIFER_S6_SUPERVISED_CHILD + active_profile=briefer must NOT redirect.

        Reproduces the Docker/profile scoping bug: the supervised default
        gateway is launched as bare ``lucifer gateway run`` with
        LUCIFER_HOME=/opt/data (the container root, whose parent is NOT
        ``profiles``), and a sticky ``active_profile`` of another profile.
        The reserved default slot must stay on the root profile.
        """
        lucifer_root = tmp_path / ".lucifer"
        lucifer_root.mkdir(parents=True, exist_ok=True)
        (lucifer_root / "active_profile").write_text("briefer")
        (lucifer_root / "profiles" / "briefer").mkdir(parents=True, exist_ok=True)

        monkeypatch.setattr(Path, "home", lambda: tmp_path)
        # Container root LUCIFER_HOME: parent dir is NOT "profiles", so the
        # #22502 guard does not short-circuit — step 2 (active_profile) runs.
        monkeypatch.setenv("LUCIFER_HOME", str(lucifer_root))
        monkeypatch.setenv("LUCIFER_S6_SUPERVISED_CHILD", "1")
        monkeypatch.setattr(sys, "argv", ["lucifer", "gateway", "run"])

        from lucifer_cli.main import _apply_profile_override
        _apply_profile_override()

        assert os.environ.get("LUCIFER_HOME") == str(lucifer_root), (
            "Supervised default gateway must stay on the root profile, not be "
            f"hijacked by active_profile; got {os.environ.get('LUCIFER_HOME')!r}"
        )

    def test_non_supervised_run_still_follows_active_profile(
        self, tmp_path, monkeypatch
    ):
        """Without the sentinel, a normal `lucifer gateway run` still honors
        active_profile — the guard is scoped strictly to supervised children."""
        result = _run_apply_profile_override(
            tmp_path,
            monkeypatch,
            lucifer_home=None,
            active_profile="briefer",
            argv=["lucifer", "gateway", "run"],
        )

        assert result is not None
        assert result.endswith("briefer")

    def test_supervised_named_profile_flag_still_wins(self, tmp_path, monkeypatch):
        """A supervised named-profile slot passes ``-p <name>`` explicitly;
        that must still resolve (the sentinel guard only skips the sticky
        active_profile fallback, never an explicit flag)."""
        lucifer_root = tmp_path / ".lucifer"
        lucifer_root.mkdir(parents=True, exist_ok=True)
        (lucifer_root / "active_profile").write_text("briefer")
        (lucifer_root / "profiles" / "briefer").mkdir(parents=True, exist_ok=True)
        (lucifer_root / "profiles" / "coder").mkdir(parents=True, exist_ok=True)

        monkeypatch.setattr(Path, "home", lambda: tmp_path)
        monkeypatch.delenv("LUCIFER_HOME", raising=False)
        monkeypatch.setenv("LUCIFER_S6_SUPERVISED_CHILD", "1")
        monkeypatch.setattr(sys, "argv", ["lucifer", "-p", "coder", "gateway", "run"])

        from lucifer_cli.main import _apply_profile_override
        _apply_profile_override()

        result = os.environ.get("LUCIFER_HOME")
        assert result is not None
        assert result.endswith("coder")

