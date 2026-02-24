import { spawn } from "node:child_process";
import { OpenAIProvider } from "@local/llm";
import { hasMemory, writeMemory } from "./store.js";

function runHelp(binary: string): Promise<string> {
  return new Promise((resolve) => {
    const child = spawn(binary, ["--help"], { shell: true });
    let output = "";
    child.stdout.on("data", (d: Buffer) => (output += d.toString()));
    child.stderr.on("data", (d: Buffer) => (output += d.toString()));
    child.on("error", () => resolve(""));
    child.on("close", () => resolve(output));
  });
}

async function fetchUrl(url: string): Promise<string> {
  const res = await fetch(url);
  const html = await res.text();
  // strip HTML tags for a rough text extraction
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 15000);
}

const SUMMARIZE_PROMPT = `You are a technical writer. Given raw CLI tool documentation, produce a concise markdown reference covering:
- Tool purpose (1 sentence)
- Key subcommands with brief descriptions
- Most useful flags/options
- Common usage patterns/examples

Be concise. Output markdown only.`;

async function summarize(binary: string, rawDocs: string): Promise<string> {
  const provider = new OpenAIProvider();
  let result = "";
  for await (const token of provider.complete(
    SUMMARIZE_PROMPT,
    `Summarize the documentation for "${binary}":\n\n${rawDocs}`
  )) {
    result += token;
  }
  return result.trim();
}

export interface LearnOptions {
  url?: string;
  help?: boolean;
}

export async function learnTool(
  binary: string,
  opts: LearnOptions = { help: true }
): Promise<string> {
  let rawDocs = "";

  if (opts.help !== false) {
    const helpOutput = await runHelp(binary);
    if (helpOutput) rawDocs += `## --help output\n${helpOutput}\n\n`;
  }

  if (opts.url) {
    const pageText = await fetchUrl(opts.url);
    if (pageText) rawDocs += `## Documentation page\n${pageText}\n\n`;
  }

  if (!rawDocs) {
    throw new Error(`Could not gather any documentation for "${binary}"`);
  }

  const summary = await summarize(binary, rawDocs);
  writeMemory(binary, summary);
  return summary;
}
