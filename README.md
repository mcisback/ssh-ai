# SSH AI

SSH AI is an experimental command-line assistant for inspecting and managing a
remote Linux server with natural-language requests. It combines Google Gemini,
Google's Agent Development Kit (ADK), and SSH to:

1. inspect the remote environment;
2. generate context-aware shell commands;
3. ask for confirmation; and
4. run approved commands over SSH.

The agent is configured as a DevOps and Linux deployment assistant. It can help
with Git repositories, Node.js applications, Docker, Docker Compose, processes,
ports, services, logs, and general deployment troubleshooting.

> **Warning**
>
> This application can execute arbitrary shell commands on a remote server.
> Treat it as a prototype, review every proposed command, and connect with a
> restricted, non-root account.

## Requirements

- Node.js 20.12 or newer (`process.loadEnvFile()` is used)
- npm
- A Google Gemini API key
- An SSH-accessible Linux server
- Password-based SSH authentication
- The server's trusted host-key fingerprint

Private-key authentication is not currently enabled in the implementation.

## Installation

```bash
git clone <repository-url>
cd ssh-ai
npm install
```

## Configuration

Create a local `.env` file. Do not commit this file.

```env
GOOGLE_GENAI_API_KEY=your_gemini_api_key

SSH_HOST=server.example.com
SSH_PORT=22
SSH_USERNAME=restricted_user
SSH_PASSWORD=your_ssh_password
SSH_HOST_FINGERPRINT=trusted_server_fingerprint

# Optional label shown in the CLI prompt
SSH_ALIAS=staging
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `GOOGLE_GENAI_API_KEY` | Yes | Authenticates requests to Gemini. |
| `SSH_HOST` | Yes | Remote server hostname or IP address. |
| `SSH_PORT` | No | SSH port; defaults to `22`. |
| `SSH_USERNAME` | Yes | Remote SSH user. |
| `SSH_PASSWORD` | Yes | Password used by the current SSH implementation. |
| `SSH_HOST_FINGERPRINT` | Yes | Expected SHA-256 host-key hash used to verify the server. |
| `SSH_ALIAS` | No | Friendly name displayed in the prompt. |

The repository's `.env.example` currently lists the AI provider variables only,
so add the SSH variables shown above to your local `.env`. `DEEPSEEK_API_KEY`
appears in that example but is not used by the current source code.

## Usage

Start the interactive CLI:

```bash
node main.js
```

Then describe the desired outcome:

```text
staging :> Check whether the web application is healthy
```

The agent may inspect the server before returning a JSON list of proposed shell
commands. Each proposed command is displayed with a confirmation prompt:

- `y` — run this command;
- `n` or Enter — skip this command;
- `a` or `all` — run this and the remaining commands without more prompts;
- `q` or `quit` — stop the current command batch.

Use `Ctrl+C` to terminate the CLI.

## How It Works

```text
Natural-language request
        |
        v
Gemini deployment agent
        |
        +-- read-only SSH inspection tool
        |
        v
JSON array of proposed commands
        |
        v
Per-command user approval
        |
        v
Remote execution over SSH
```

1. `main.js` loads `.env` and starts an ADK `InMemoryRunner`.
2. `agent.js` configures a Gemini agent using `gemini-flash-latest`.
3. The agent can call the SSH tool to discover relevant server state.
4. The agent returns shell commands as a JSON array.
5. The CLI asks the user whether each command should run.
6. Approved commands are executed through `ssh2`.
7. Responses and command results are accumulated as context for later requests
   during the same process.

Although ADK runs each request through an ephemeral session, the CLI manually
passes its accumulated context into subsequent requests.

## Project Structure

```text
ssh-ai/
├── tools/
│   └── ssh.js        # SSH connection and ADK inspection tool
├── agent.js          # Agent role, model, rules, and output contract
├── console.js        # Readline prompt helper
├── main.js           # Interactive loop, approvals, and command execution
├── .env.example      # Environment-variable template
├── .gitignore
├── package.json
└── README.md
```

## Security Considerations

- **Inspection commands run automatically.** The agent is instructed to use
  only read-only inspection commands, but this restriction is prompt-based and
  is not enforced by a command allowlist or sandbox.
- **Approved commands have full SSH-user access.** Verify paths, quoting,
  redirects, pipelines, and destructive operations before approving anything.
- **Server data is sent to the model.** Relevant command output, repository
  information, logs, and accumulated session context may be included in Gemini
  requests. Do not use the tool where this would expose sensitive data.
- **Use least privilege.** Prefer a dedicated account without unrestricted
  `sudo`, production credentials, or access to unrelated applications.
- **Keep secrets local.** `.env` is ignored by Git. Never paste API keys,
  passwords, private keys, tokens, or secret environment values into requests.
- **Verify the host key independently.** Set
  `SSH_HOST_FINGERPRINT` from a trusted source before connecting.
- **Be careful with `all`.** It removes confirmation for the rest of the
  current generated command list.

## Current Limitations

- Password authentication is the only active SSH authentication method.
- Each SSH command creates a new connection, so shell state and working
  directories do not persist between commands.
- Commands are executed asynchronously rather than strictly waiting for each
  preceding command to finish.
- Agent output is expected to be valid JSON; malformed output is not recovered
  automatically.
- The 30-second SSH operation timeout is fixed in the source.
- There is no automated test suite or configured `npm start` script.
- Read-only inspection is governed by agent instructions rather than technical
  enforcement.

## Main Dependencies

| Package | Purpose |
| --- | --- |
| `@google/adk` | Agent configuration and execution |
| `ssh2` | SSH connections and remote command execution |
| `zod` | ADK tool parameter schema |

## Resources

- [Google ADK documentation](https://google.github.io/adk-docs/)
- [Google ADK JavaScript repository](https://github.com/google/adk-js)
- [Gemini API documentation](https://ai.google.dev/gemini-api/docs)
- [`ssh2` documentation](https://github.com/mscdex/ssh2)
