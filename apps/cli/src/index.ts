#!/usr/bin/env node

import { OpenAIProvider, type StepHistory } from "@local/llm";
import { hasMemory, readMemory, learnTool } from "@local/memory";
import { parseArgs } from "node:util";
import { createInterface } from "node:readline";
import { execute } from "./executor.js";
import { confirm } from "./prompt.js";

function promptInput(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function handleLearn(binary: string) {
  if (!binary) {
    console.error("Usage: clai learn <binary>");
    process.exit(1);
  }

  const url = await promptInput(
    "Docs URL (press enter to use --help only): "
  );

  console.log(`\nLearning about ${binary}...`);
  const summary = await learnTool(binary, {
    help: true,
    url: url || undefined,
  });
  console.log(`\nSaved to ~/.clai/memory/${binary}.md\n`);
  console.log(summary);
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      command: { type: "string", short: "c" },
      raw: { type: "boolean", default: false },
      yes: { type: "boolean", short: "y", default: false },
    },
  });

  // handle `clai learn <binary>`
  if (positionals[0] === "learn") {
    await handleLearn(positionals[1]);
    return;
  }

  const binary = positionals[0];
  const input = values.command || positionals.slice(1).join(" ");

  if (!binary || !input) {
    console.error("Usage: clai <binary> [natural language...]");
    console.error("       clai <binary> -c \"natural language input\"");
    console.error("       clai learn <binary>");
    console.error("Flags: --raw  --yes/-y");
    process.exit(1);
  }

  // auto-learn unknown tools
  if (!hasMemory(binary)) {
    console.log(`Unknown tool '${binary}'. Learning about it first...\n`);
    try {
      await learnTool(binary, { help: true });
      console.log(`Saved to ~/.clai/memory/${binary}.md\n`);
    } catch {
      console.log(`Could not learn about '${binary}', proceeding without memory.\n`);
    }
  }

  const toolMemory = hasMemory(binary) ? readMemory(binary) : undefined;
  const provider = new OpenAIProvider();
  const history: StepHistory = [];

  // iterative command loop
  while (true) {
    let command = "";
    process.stdout.write("\n> ");

    for await (const token of provider.generateNextCommand(binary, input, history, toolMemory)) {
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
