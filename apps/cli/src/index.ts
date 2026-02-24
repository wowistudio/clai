#!/usr/bin/env node

import { OpenAIProvider, type StepHistory } from "@local/llm";
import { parseArgs } from "node:util";
import { execute } from "./executor.js";
import { confirm } from "./prompt.js";

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      command: { type: "string", short: "c" },
      raw: { type: "boolean", default: false },
      yes: { type: "boolean", short: "y", default: false },
    },
  });

  const binary = positionals[0];
  const input = values.command || positionals.slice(1).join(" ");

  if (!binary || !input) {
    console.error("Usage: clai <binary> [natural language...]");
    console.error("       clai <binary> -c \"natural language input\"");
    console.error("Flags: --raw  --yes/-y");
    process.exit(1);
  }

  const provider = new OpenAIProvider();
  const history: StepHistory = [];

  // iterative command loop
  while (true) {
    let command = "";
    process.stdout.write("\n> ");

    for await (const token of provider.generateNextCommand(binary, input, history)) {
      process.stdout.write(token);
      command += token;
    }

    command = command.trim();
    process.stdout.write("\n\n");

    if (command === "[DONE]" || command === "") break;

    if (!values.yes) {
      const ok = await confirm(`Execute: ${command}?`);
      if (!ok) {
        console.log("Skipped.");
        history.push({ command, output: "[skipped by user]" });
        continue;
      }
    }

    const result = await execute(command);
    history.push({ command, output: result.output });
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
