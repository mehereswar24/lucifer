# Neptune

Neptune is an advanced, terminal-first AI agent framework and multi-platform automation assistant. It connects powerful LLMs to your local environment, chat platforms, and workflows to act as a fully autonomous agent.

## Features

- **Multi-Platform Integration:** Out-of-the-box support for connecting the agent to WhatsApp, Discord, Slack, Telegram, Matrix, IRC, and more.
- **Terminal UI (TUI):** A rich, interactive terminal user interface for monitoring the agent, managing tasks, and debugging workflows.
- **Web Dashboard:** A local web-based dashboard (port 5191) to configure your models, manage sessions, and view agent transcripts.
- **Tool Sandbox:** Connect the agent to your local files, shell commands, web browsers, and code execution environments.
- **Conversational AI:** Experience fluid voice and text conversations with your assistant.
- **Image Generation:** Easily generate and preview images using built-in agent capabilities.
- **Extensible:** Easily build custom skills and plugins using Python or Node.js.

## Getting Started

1. **Start the Agent:**
   ```bash
   python -m neptune_cli.main
   ```

2. **Launch the Gateway Server (for external integrations):**
   ```bash
   python -m neptune_cli.main gateway
   ```

3. **Open the Web Dashboard:**
   ```bash
   python -m neptune_cli.main dashboard --port 5191
   ```
   Navigate to `http://localhost:5191/` in your browser.

## Configuration

Run the setup wizard at any time to configure your LLM providers (Ollama, OpenAI, Anthropic, etc.):

```bash
python -m neptune_cli.main setup
```

## Contributing

Pull requests and issues are welcome! Feel free to modify the system to fit your custom automation workflows.
