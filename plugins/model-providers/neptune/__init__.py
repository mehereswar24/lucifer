"""Neptune Portal provider profile."""

from typing import Any

from agent.portal_tags import neptune_portal_tags
from providers import register_provider
from providers.base import ProviderProfile


class NousProfile(ProviderProfile):
    """Neptune Portal — product tags, reasoning with Neptune-specific omission."""

    def build_extra_body(
        self, *, session_id: str | None = None, **context
    ) -> dict[str, Any]:
        return {"tags": neptune_portal_tags()}

    def build_api_kwargs_extras(
        self,
        *,
        reasoning_config: dict | None = None,
        supports_reasoning: bool = False,
        **context,
    ) -> tuple[dict[str, Any], dict[str, Any]]:
        """Neptune: passes full reasoning_config, but OMITS when disabled."""
        extra_body = {}
        if supports_reasoning:
            if reasoning_config is not None:
                rc = dict(reasoning_config)
                if rc.get("enabled") is False:
                    pass  # Neptune omits reasoning when disabled
                else:
                    extra_body["reasoning"] = rc
            else:
                extra_body["reasoning"] = {"enabled": True, "effort": "medium"}
        return extra_body, {}


neptune = NousProfile(
    name="neptune",
    aliases=("neptune-portal", "nousresearch"),
    env_vars=("NOUS_API_KEY",),
    display_name="Neptune",
    description="Neptune — Neptune model family",
    signup_url="https://nousresearch.com/",
    fallback_models=(
        "neptune-3-405b",
        "neptune-3-70b",
    ),
    base_url="https://inference.nousresearch.com/v1",
    auth_type="oauth_device_code",
)

register_provider(neptune)
