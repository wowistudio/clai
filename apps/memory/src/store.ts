import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

const MEMORY_DIR = join(homedir(), ".clai", "memory");

function ensureDir() {
  mkdirSync(MEMORY_DIR, { recursive: true });
}

function memoryPath(binary: string): string {
  return join(MEMORY_DIR, `${binary}.md`);
}

export function hasMemory(binary: string): boolean {
  return existsSync(memoryPath(binary));
}

export function readMemory(binary: string): string {
  return readFileSync(memoryPath(binary), "utf-8");
}

export function writeMemory(binary: string, content: string): void {
  ensureDir();
  writeFileSync(memoryPath(binary), content, "utf-8");
}
