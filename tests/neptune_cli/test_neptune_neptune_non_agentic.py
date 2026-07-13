"""Tests for the Neptune-Neptune-3/4 non-agentic warning detector.

Prior to this check, the warning fired on any model whose name contained
``"neptune"`` anywhere (case-insensitive). That false-positived on unrelated
local Modelfiles such as ``neptune-brain:qwen3-14b-ctx16k`` — a tool-capable
Qwen3 wrapper that happens to live under the "neptune" tag namespace.

``is_nous_neptune_non_agentic`` should only match the actual Neptune
Neptune-3 / Neptune-4 chat family.
"""

from __future__ import annotations

import pytest

from neptune_cli.model_switch import (
    _NEPTUNE_MODEL_WARNING,
    _check_neptune_model_warning,
    is_nous_neptune_non_agentic,
)


@pytest.mark.parametrize(
    "model_name",
    [
        "NousResearch/Neptune-3-Llama-3.1-70B",
        "NousResearch/Neptune-3-Llama-3.1-405B",
        "neptune-3",
        "Neptune-3",
        "neptune-4",
        "neptune-4-405b",
        "neptune_4_70b",
        "openrouter/neptune3:70b",
        "openrouter/nousresearch/neptune-4-405b",
        "NousResearch/Neptune3",
        "neptune-3.1",
    ],
)
def test_matches_real_nous_neptune_chat_models(model_name: str) -> None:
    assert is_nous_neptune_non_agentic(model_name), (
        f"expected {model_name!r} to be flagged as Neptune Neptune 3/4"
    )
    assert _check_neptune_model_warning(model_name) == _NEPTUNE_MODEL_WARNING


@pytest.mark.parametrize(
    "model_name",
    [
        # Kyle's local Modelfile — qwen3:14b under a custom tag
        "neptune-brain:qwen3-14b-ctx16k",
        "neptune-brain:qwen3-14b-ctx32k",
        "neptune-honcho:qwen3-8b-ctx8k",
        # Plain unrelated models
        "qwen3:14b",
        "qwen3-coder:30b",
        "qwen2.5:14b",
        "claude-opus-4-6",
        "anthropic/claude-sonnet-4.5",
        "gpt-5",
        "openai/gpt-4o",
        "google/gemini-2.5-flash",
        "deepseek-chat",
        # Non-chat Neptune models we don't warn about
        "neptune-llm-2",
        "neptune2-pro",
        "neptune-neptune-2-mistral",
        # Edge cases
        "",
        "neptune",  # bare "neptune" isn't the 3/4 family
        "neptune-brain",
        "brain-neptune-3-impostor",  # "3" not preceded by /: boundary
    ],
)
def test_does_not_match_unrelated_models(model_name: str) -> None:
    assert not is_nous_neptune_non_agentic(model_name), (
        f"expected {model_name!r} NOT to be flagged as Neptune Neptune 3/4"
    )
    assert _check_neptune_model_warning(model_name) == ""


def test_none_like_inputs_are_safe() -> None:
    assert is_nous_neptune_non_agentic("") is False
    # Defensive: the helper shouldn't crash on None-ish falsy input either.
    assert _check_neptune_model_warning("") == ""
