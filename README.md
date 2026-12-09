# Google ADK Bootstrap

A minimal Node.js starter project for building AI agents using Google's Agent Development Kit (ADK), Gemini, and Google Search.

This project provides a simple command-line interface that allows users to interact with an AI agent capable of searching the web and answering questions in natural language.

## Features

- Google Agent Development Kit (`@google/adk`)
- Gemini AI integration
- Built-in Google Search tool
- Interactive command-line interface
- Ephemeral agent sessions
- Native Node.js environment variable loading
- No additional runtime dependencies besides Google ADK
- Easily extensible with custom tools and agents

## Prerequisites

- Node.js 22 or higher
- npm
- Google Gemini API key

Get your API key from [Google AI Studio](https://aistudio.google.com/apikey).

## Getting Started

### 1. Install dependencies

```bash
npm install
```

If starting from scratch:

```bash
npm install @google/adk
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
GOOGLE_GENAI_API_KEY=your_api_key_here
```

Never commit your `.env` file to version control.

### 3. Run the application

```bash
node main.js
```

Enter your query when prompted:

```text
What do you want to search on google ?
```

The agent will process your query, use Google Search when needed, and print its response directly to the terminal.

## Project Structure

```text
google-adk-bootstrap/
├── agent.js
├── main.js
├── package.json
├── .env
├── .gitignore
└── README.md
```

| File           | Description                                                                |
| -------------- | -------------------------------------------------------------------------- |
| `agent.js`     | Agent definition, model, instructions, tools and application configuration |
| `main.js`      | CLI interface and agent execution                                          |
| `package.json` | Project dependencies and configuration                                     |
| `.env`         | Environment variables and API credentials                                  |
| `.gitignore`   | Files excluded from version control                                        |

## Agent Configuration

The agent is defined in `agent.js` using `LlmAgent`.

```javascript
export const rootAgent = new LlmAgent({
  name: "search_assistant",
  description: "An assistant that can search the web.",
  model: "gemini-flash-latest",
  instruction:
    "You are a helpful assistant. Answer user questions using Google Search when needed.",
  tools: [GOOGLE_SEARCH],
});
```

The agent is wrapped inside an ADK application:

```javascript
export const app = new App({
  name: "agents",
  rootAgent: rootAgent,
});
```

## How It Works

1. The application loads environment variables.
2. The CLI prompts the user for a query.
3. The query is passed to the agent through `InMemoryRunner`.
4. Gemini processes the query and determines whether Google Search is needed.
5. The runner receives agent execution events.
6. The final response is printed to the terminal.
7. The CLI closes.

The application uses `runEphemeral()`, meaning each execution runs in a temporary session without persistent conversation history.

## Extending the Agent

This repository is designed as a lightweight starting point for more advanced AI agents.

Possible extensions include:

- Custom function tools
- SSH integrations
- REST API integrations
- Database connections
- Multi-agent orchestration
- Persistent conversation sessions
- MCP integrations
- Automated workflows
- Application monitoring and diagnostics

## Technologies

| Technology       | Purpose                     |
| ---------------- | --------------------------- |
| Node.js 22+      | JavaScript runtime          |
| Google ADK       | Agent development framework |
| Google Gemini    | Large language model        |
| Google Search    | Web search and grounding    |
| Node.js Readline | Interactive CLI             |

## Resources

- [Google ADK Documentation](https://adk.dev/)
- [Google ADK JavaScript SDK](https://github.com/google/adk-js)
- [Gemini API Documentation](https://ai.google.dev/)
- [Google AI Studio](https://aistudio.google.com/)
- [Node.js Documentation](https://nodejs.org/docs/latest-v22.x/api/)

---

A lightweight bootstrap for experimenting with Google ADK and building AI-powered Node.js applications.
