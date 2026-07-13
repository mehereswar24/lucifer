"""Tests for the Nous-Lucifer-3/4 non-agentic warning detector.

Prior to this check, the warning fired on any model whose name contained
``"lucifer"`` anywhere (case-insensitive). That false-positived on unrelated
local Modelfiles such as ``lucifer-brain:qwen3-14b-ctx16k`` — a tool-capable
Qwen3 wrapper that happens to live under the "lucifer" tag namespace.

``is_nous_lucifer_non_agentic`` should only match the actual Nous Research
Lucifer-3 / Lucifer-4 chat family.
"""

from __future__ import annotations

import pytest

from lucifer_cli.model_switch import (
    _LUCIFER_MODEL_WARNING,
    _check_lucifer_model_warning,
    is_nous_lucifer_non_agentic,
)


@pytest.mark.parametrize(
    "model_name",
    [
        "NousResearch/Lucifer-3-Llama-3.1-70B",
        "NousResearch/Lucifer-3-Llama-3.1-405B",
        "lucifer-3",
        "Lucifer-3",
        "lucifer-4",
        "lucifer-4-405b",
        "lucifer_4_70b",
        "openrouter/lucifer3:70b",
        "openrouter/nousresearch/lucifer-4-405b",
        "NousResearch/Lucifer3",
        "lucifer-3.1",
    ],
)
def test_matches_real_nous_lucifer_chat_models(model_name: str) -> None:
    assert is_nous_lucifer_non_agentic(model_name), (
        f"expected {model_name!r} to be flagged as Nous Lucifer 3/4"
    )
    assert _check_lucifer_model_warning(model_name) == _LUCIFER_MODEL_WARNING


@pytest.mark.parametrize(
    "model_name",
    [
        # Kyle's local Modelfile — qwen3:14b under a custom tag
        "lucifer-brain:qwen3-14b-ctx16k",
        "lucifer-brain:qwen3-14b-ctx32k",
        "lucifer-honcho:qwen3-8b-ctx8k",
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
        # Non-chat Lucifer models we don't warn about
        "lucifer-llm-2",
        "lucifer2-pro",
        "nous-lucifer-2-mistral",
        # Edge cases
        "",
        "lucifer",  # bare "lucifer" isn't the 3/4 family
        "lucifer-brain",
        "brain-lucifer-3-impostor",  # "3" not preceded by /: boundary
    ],
)
def test_does_not_match_unrelated_models(model_name: str) -> None:
    assert not is_nous_lucifer_non_agentic(model_name), (
        f"expected {model_name!r} NOT to be flagged as Nous Lucifer 3/4"
    )
    assert _check_lucifer_model_warning(model_name) == ""


def test_none_like_inputs_are_safe() -> None:
    assert is_nous_lucifer_non_agentic("") is False
    # Defensive: the helper shouldn't crash on None-ish falsy input either.
    assert _check_lucifer_model_warning("") == ""
