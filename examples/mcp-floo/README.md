# Floo MCP Server Integration

<p align="center">
  <picture>
    <source srcset="https://raw.githubusercontent.com/AIGNE-io/aigne-framework/main/logo-dark.svg" media="(prefers-color-scheme: dark)">
    <source srcset="https://raw.githubusercontent.com/AIGNE-io/aigne-framework/main/logo.svg" media="(prefers-color-scheme: light)">
    <img src="https://raw.githubusercontent.com/AIGNE-io/aigne-framework/main/logo.svg" alt="AIGNE Logo" width="400" />
  </picture>
</p>

This is a demonstration of using [AIGNE Framework](https://github.com/AIGNE-io/aigne-framework) and the [Floo MCP Server](https://getfloo.com/docs/guides/mcp) to build and run production web apps. Floo is a platform that runs agents' web apps in production: hosting, Postgres, sign-in for people and agents, scheduled jobs, file storage, secrets, and logs, managed through MCP. Its MCP server is remote (Streamable HTTP) at `https://api.getfloo.com/mcp`, authenticated with a Floo API key sent as an `Authorization: Bearer $FLOO_KEY` header. The example supports both one-shot and interactive chat modes.

```mermaid
flowchart LR

in(In)
out(Out)
agent(AI Agent)
floo(Floo MCP Agent)
listApps(List Apps)
createApp(Create App)
deploy(Plan Deploy)
logs(Get Logs)

in --> agent <--> floo

subgraph MCP Agent
  floo <--> listApps
  floo <--> createApp
  floo <--> deploy
  floo <--> logs
end

agent --> out

classDef inputOutput fill:#f9f0ed,stroke:#debbae,stroke-width:2px,color:#b35b39,font-weight:bolder;
classDef processing fill:#F0F4EB,stroke:#C2D7A7,stroke-width:2px,color:#6B8F3C,font-weight:bolder;

class in inputOutput
class out inputOutput
class agent processing
class floo processing
class listApps processing
class createApp processing
class deploy processing
class logs processing
```

## Prerequisites

* [Node.js](https://nodejs.org) (>=20.0) and npm installed on your machine
* An [OpenAI API key](https://platform.openai.com/api-keys) for interacting with OpenAI's services
* A Floo API key, set as the `FLOO_KEY` environment variable
* Optional dependencies (if running the example from source code):
  * [Bun](https://bun.sh) for running unit tests & examples
  * [Pnpm](https://pnpm.io) for package management

## Quick Start (No Installation Required)

### Run the Example

```bash
export FLOO_KEY="your-floo-api-key"

npx -y @aigne/example-mcp-floo # Run the example
```

### Connect to an AI Model

As an example, running `npx -y @aigne/example-mcp-floo` requires an AI model. If this is your first run, you need to connect one.

- Connect via the official AIGNE Hub

Choose the first option and your browser will open the official AIGNE Hub page. Follow the prompts to complete the connection. If you're a new user, the system automatically grants 400,000 tokens for you to use.

![connect to official aigne hub](../images/connect-to-aigne-hub.png)

- Connect via a third-party model provider

Using OpenAI as an example, you can configure the provider's API key via environment variables. After configuration, run the example again:

```bash
export OPENAI_API_KEY="your-openai-api-key" # Set your OpenAI API key
```

For more details on third-party model configuration (e.g., OpenAI, DeepSeek, Google Gemini), see [.env.local.example](./.env.local.example).

After configuration, run the example again.

### Debugging

The `aigne observe` command starts a local web server to monitor and analyze agent execution data. It provides a user-friendly interface to inspect traces, view detailed call information, and understand your agent's behavior during runtime.

## Installation

### Clone the Repository

```bash
git clone https://github.com/AIGNE-io/aigne-framework
```

### Install Dependencies

```bash
cd aigne-framework/examples/mcp-floo

pnpm install
```

### Run the Example

```bash
pnpm start # Run in one-shot mode (default)

# Run in interactive chat mode
pnpm start -- --interactive

# Use pipeline input
echo "List my Floo organizations and apps" | pnpm start
```

### Run Options

The example supports the following command-line parameters:

| Parameter | Description | Default |
|-----------|-------------|---------|
| `--interactive` | Run in interactive chat mode | Disabled (one-shot mode) |
| `--model <provider[:model]>` | AI model to use in format 'provider\[:model]' where model is optional. Examples: 'openai' or 'openai:gpt-4o-mini' | openai |
| `--temperature <value>` | Temperature for model generation | Provider default |
| `--top-p <value>` | Top-p sampling value | Provider default |
| `--presence-penalty <value>` | Presence penalty value | Provider default |
| `--frequency-penalty <value>` | Frequency penalty value | Provider default |
| `--log-level <level>` | Set logging level (ERROR, WARN, INFO, DEBUG, TRACE) | INFO |
| `--input`, `-i <input>` | Specify input directly | None |

## Example

The following example demonstrates how to connect to Floo's remote MCP server:

```typescript
import { AIAgent, AIGNE, MCPAgent } from "@aigne/core";
import { OpenAIChatModel } from "@aigne/openai";

// Load environment variables
const { OPENAI_API_KEY, FLOO_KEY } = process.env;

// Initialize OpenAI model
const model = new OpenAIChatModel({
  apiKey: OPENAI_API_KEY,
});

// Initialize Floo MCP agent (remote, Streamable HTTP, Bearer auth)
const flooMCPAgent = await MCPAgent.from({
  url: "https://api.getfloo.com/mcp",
  transport: "streamableHttp",
  opts: {
    requestInit: {
      headers: {
        Authorization: `Bearer ${FLOO_KEY}`,
      },
    },
  },
});

// Create AIGNE
const aigne = new AIGNE({
  model,
  skills: [flooMCPAgent],
});

// Create AI agent with Floo-specific instructions
const agent = AIAgent.from({
  instructions: "You are an assistant that helps users build and run production web apps with Floo.",
  inputKey: "message",
});

// Example: List apps
const result = await aigne.invoke(agent, {
  message: "List my Floo organizations and apps",
});

console.log(result);

// Shutdown the aigne when done
await aigne.shutdown();
```

## Available Floo Operations

The Floo MCP server provides 40 tools, including:

1. **Organization and app operations**: list organizations, list apps, create apps
2. **Deploy operations**: plan deploys, list deploys, read logs
3. **Configuration**: set environment variables and manage secrets

See the [Floo MCP guide](https://getfloo.com/docs/guides/mcp) for the full tool list.

## License

This project is licensed under the MIT License.
