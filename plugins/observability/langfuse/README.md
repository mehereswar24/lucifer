# Langfuse Observability Plugin

This plugin ships bundled with Lucifer but is **opt-in** — it only loads when
you explicitly enable it.

## Enable

Pick one:

```bash
# Interactive: walks you through credentials + SDK install + enable
lucifer tools  # → Langfuse Observability

# Manual
pip install langfuse
lucifer plugins enable observability/langfuse
```

## Required credentials

Set these in `~/.lucifer/.env` (or via `lucifer tools`):

```bash
LUCIFER_LANGFUSE_PUBLIC_KEY=pk-lf-...
LUCIFER_LANGFUSE_SECRET_KEY=sk-lf-...
LUCIFER_LANGFUSE_BASE_URL=https://cloud.langfuse.com   # or your self-hosted URL
```

Without the SDK or credentials the hooks no-op silently — the plugin fails
open.

## Verify

```bash
lucifer plugins list                 # observability/langfuse should show "enabled"
lucifer chat -q "hello"              # then check Langfuse for a "Lucifer turn" trace
```

## Optional tuning

```bash
LUCIFER_LANGFUSE_ENV=production       # environment tag
LUCIFER_LANGFUSE_RELEASE=v1.0.0       # release tag
LUCIFER_LANGFUSE_SAMPLE_RATE=0.5      # sample 50% of traces
LUCIFER_LANGFUSE_MAX_CHARS=12000      # max chars per field (default: 12000)
LUCIFER_LANGFUSE_DEBUG=true           # verbose plugin logging
```

## Disable

```bash
lucifer plugins disable observability/langfuse
```
