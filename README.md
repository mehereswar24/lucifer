# 🌊 Neptune

**Neptune** is a powerful, terminal-first autonomous AI agent framework and multi-platform automation assistant. It connects state-of-the-art LLMs to your local environment, chat platforms, and workflows — acting as a fully autonomous coding, research, and productivity agent.

---

## ✨ Features

- **🤖 Fully Autonomous Agent**: Give Neptune a goal and watch it reason, plan, and execute multi-step tasks using a rich toolset.
- **📡 Multi-Platform Integration**: Out-of-the-box gateway support for WhatsApp, Discord, Slack, Telegram, Matrix, and IRC.
- **🖥️ Terminal UI (TUI)**: A rich, interactive terminal interface for monitoring the agent, managing sessions, and debugging workflows.
- **🌐 Web Dashboard**: A local web-based dashboard (port 5191) to configure models, manage sessions, and view agent transcripts.
- **🧰 Extensible Toolset**: Connect the agent to your local files, shell commands, browsers, and code execution environments.
- **🗣️ Voice & Conversation**: Fluid voice and text-based conversations with your assistant.
- **🖼️ Image Generation**: Generate and preview images using built-in agent capabilities.
- **🔌 Plugin System**: Build custom skills and plugins in Python or Node.js.
- **🔗 MCP Support**: Compatible with the Model Context Protocol for connecting external tool servers.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Core** | Python 3.12+ |
| **LLM Providers** | Ollama, OpenAI, Anthropic, Google Gemini, and more |
| **TUI** | Rich / Textual |
| **Web UI** | Local web server (port 5191) |
| **Packaging** | `uv`, `pyproject.toml` |
| **Containerization** | Docker / Docker Compose |

---

## 🚀 Quickstart

### Using `uv` (Recommended)

```bash
# Clone the repository
git clone https://github.com/mehereswar24/neptune.git
cd neptune

# Install dependencies
uv sync

# Run the setup wizard to configure your LLM provider
python -m neptune_cli.main setup

# Launch the agent
python -m neptune_cli.main
```

### Using Docker

```bash
docker compose up
```

---

## 🖥️ Usage

| Command | Description |
|---|---|
| `python -m neptune_cli.main` | Start the interactive agent |
| `python -m neptune_cli.main setup` | Run the configuration wizard |
| `python -m neptune_cli.main gateway` | Launch the gateway for external integrations |
| `python -m neptune_cli.main dashboard` | Open the local web dashboard |

---

## 📂 Project Structure

```text
neptune/
├── agent/              # Core agent loop and reasoning engine
├── providers/          # LLM provider integrations
├── gateway/            # External platform connectors (Telegram, Discord, etc.)
├── tools/              # Agent toolset (file I/O, shell, browser)
├── skills/             # Reusable skill definitions
├── plugins/            # Extensible plugin system
├── neptune_cli/        # CLI entry points
├── web/                # Local web dashboard
└── docs/               # Documentation
```

---

## 🤝 Contributing

Pull requests and issues are welcome! Check out [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

**Built for those who want their AI to actually do the work. 🌊**
