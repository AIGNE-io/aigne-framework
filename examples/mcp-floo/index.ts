#!/usr/bin/env bunwrapper

import assert from "node:assert";
import { runWithAIGNE } from "@aigne/cli/utils/run-with-aigne.js";
import { AIAgent, MCPAgent } from "@aigne/core";
import { DefaultMemory } from "@aigne/default-memory";

const { FLOO_KEY } = process.env;

assert(FLOO_KEY, "Please set the FLOO_KEY environment variable");

await runWithAIGNE(
  async () => {
    const floo = await MCPAgent.from({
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

    const agent = AIAgent.from({
      name: "example_floo",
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
      skills: [floo],
      memory: new DefaultMemory(),
      inputKey: "message",
    });

    return agent;
  },
  {
    chatLoopOptions: {
      welcome:
        "Hello! I'm a chatbot that can help you build and run apps with Floo. Try asking me to list your apps!",
      defaultQuestion: "List my Floo organizations and apps",
    },
  },
);

process.exit(0);
