import OpenAI from "openai";
import type { LLMProvider, StepHistory } from "./provider.js";

const COMMAND_SYSTEM_PROMPT = `You are a CLI command generator. You will be given a binary name, a task description, and optionally a history of previously executed commands with their outputs.

Rules:
- Output ONLY the next single shell command to run
- If the task is already complete (based on history), respond with exactly: [DONE]
- Support piped commands using | and chained commands using &&
- No explanation, no markdown, no backticks — just the raw command
- If a previous command failed, adapt your next command accordingly
`;

function formatHistory(history: StepHistory): string {
  if (history.length === 0) return "";
  return (
    "\n\nPrevious steps:\n" +
    history
      .map(
        (s, i) =>
          `Step ${i + 1}:\n  Command: ${s.command}\n  Output: ${s.output}`
      )
      .join("\n")
  );
}

export class OpenAIProvider implements LLMProvider {
  private client: OpenAI;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY environment variable is required");
    }
    this.client = new OpenAI({ apiKey });
  }

  async *generateNextCommand(
    binary: string,
    input: string,
    history: StepHistory,
    toolMemory?: string
  ): AsyncGenerator<string> {
    let systemPrompt = COMMAND_SYSTEM_PROMPT;
    if (toolMemory) {
      systemPrompt += `\nTool reference for ${binary}:\n${toolMemory}`;
    }

    const stream = await this.client.chat.completions.create({
      model: "gpt-4o",
      stream: true,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Binary: ${binary}\nTask: ${input}${formatHistory(history)}`,
        },
      ],
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  }

  async *complete(
    systemPrompt: string,
    userMessage: string
  ): AsyncGenerator<string> {
    const stream = await this.client.chat.completions.create({
      model: "gpt-4o",
      stream: true,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  }
}
