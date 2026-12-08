import assert from "node:assert";
import { AIAgent, AIGNE, MCPAgent } from "@aigne/core";
import { OpenAIChatModel } from "@aigne/openai";

const { OPENAI_API_KEY, FLOO_KEY } = process.env;
assert(OPENAI_API_KEY, "Please set the OPENAI_API_KEY environment variable");
assert(FLOO_KEY, "Please set the FLOO_KEY environment variable");

const model = new OpenAIChatModel({
  apiKey: OPENAI_API_KEY,
});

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

const aigne = new AIGNE({
  model,
  skills: [flooMCPAgent],
});

const agent = AIAgent.from({
  instructions: `\
## Floo App Assistant
You are an assistant that helps users build and run production web apps with Floo.
You can perform various Floo operations like:
1. Listing organizations and apps
2. Creating apps
3. Planning and checking deploys
4. Reading app logs
5. Setting environment variables
6. And many more Floo operations

Always provide clear, concise responses with relevant information from Floo.
`,
  inputKey: "message",
});

// Example 1: List organizations
console.log("Example 1: Listing organizations");
const orgsResult = await aigne.invoke(agent, {
  message: "List my Floo organizations",
});
console.log(orgsResult);
console.log("\n------------------------\n");

// Example 2: List apps
console.log("Example 2: Listing apps");
const appsResult = await aigne.invoke(agent, {
  message: "List the apps in my first organization",
});
console.log(appsResult);
console.log("\n------------------------\n");

// Example 3: Check recent deploys
console.log("Example 3: Checking recent deploys");
const deploysResult = await aigne.invoke(agent, {
  message: "Show the recent deploys for my first app and summarize their status",
});
console.log(deploysResult);

await aigne.shutdown();
