import { spawn } from "node:child_process";

export interface ExecResult {
  exitCode: number;
  output: string;
}

export function execute(command: string): Promise<ExecResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, { shell: true });

    let output = "";

    child.stdout.on("data", (data: Buffer) => {
      const text = data.toString();
      output += text;
      process.stdout.write(text);
    });

    child.stderr.on("data", (data: Buffer) => {
      const text = data.toString();
      output += text;
      process.stderr.write(text);
    });

    child.on("error", reject);
    child.on("close", (code) => resolve({ exitCode: code ?? 1, output }));
  });
}
