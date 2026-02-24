export type StepHistory = Array<{ command: string; output: string }>;

export interface LLMProvider {
  generateNextCommand(
    binary: string,
    input: string,
    history: StepHistory
  ): AsyncGenerator<string>;
}
