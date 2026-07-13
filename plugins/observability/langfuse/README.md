# Langfuse Observability Plugin

This plugin ships bundled with Neptune but is **opt-in** — it only loads when
you explicitly enable it.

## Enable

Pick one:

```bash
# Interactive: walks you through credentials + SDK install + enable
neptune tools  # → Langfuse Observability

# Manual
pip install langfuse
neptune plugins enable observability/langfuse
```

## Required credentials

Set these in `~/.neptune/.env` (or via `neptune tools`):

```bash
NEPTUNE_LANGFUSE_PUBLIC_KEY=pk-lf-...
NEPTUNE_LANGFUSE_SECRET_KEY=sk-lf-...
NEPTUNE_LANGFUSE_BASE_URL=https://cloud.langfuse.com   # or your self-hosted URL
```

Without the SDK or credentials the hooks no-op silently — the plugin fails
open.

## Verify

```bash
neptune plugins list                 # observability/langfuse should show "enabled"
neptune chat -q "hello"              # then check Langfuse for a "Neptune turn" trace
```

## Optional tuning

```bash
NEPTUNE_LANGFUSE_ENV=production       # environment tag
NEPTUNE_LANGFUSE_RELEASE=v1.0.0       # release tag
NEPTUNE_LANGFUSE_SAMPLE_RATE=0.5      # sample 50% of traces
NEPTUNE_LANGFUSE_MAX_CHARS=12000      # max chars per field (default: 12000)
NEPTUNE_LANGFUSE_DEBUG=true           # verbose plugin logging
```

## Disable

```bash
neptune plugins disable observability/langfuse
```
