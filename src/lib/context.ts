import { readFileSync, readdirSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import { homedir, platform } from "node:os";
import type { LLMMessage } from "./llm.js";

const defaultRole = "user";

export function buildSystemPrompt(): string {
  const workdir = process.cwd();
  const structure = getDirectoryTree(workdir);

  let prompt = readFileSync(resolve(workdir, "system.md"), "utf-8");
  prompt = prompt.replace("{WORKDIR}", workdir);
  prompt = prompt.replace("{STRUCTURE}", structure);
  prompt = prompt.replace("{OS}", `Platform: ${platform}`);
  return prompt;
}

export function loadAgentPrompt(agentName: string): string {
  const workdir = process.cwd();
  return readFileSync(resolve(workdir, "agents", `${agentName}.md`), "utf-8");
}

export function buildMessages(
  systemContent: string,
  agentPrompt: string = "",
  extraContext: string = "",
): LLMMessage[] {
  const messages: LLMMessage[] = [
    { role: defaultRole, content: systemContent },
  ];

  if (agentPrompt) {
    messages.push({ role: defaultRole, content: agentPrompt });
  }

  if (extraContext) {
    messages.push({ role: defaultRole, content: extraContext });
  }

  return messages;
}

function getDirectoryTree(dir: string, prefix: string = ""): string {
  const ignoreDirs = new Set([
    "node_modules",
    ".git",
    "dist",
    "docs",
    ".opencode",
    ".next",
    "__pycache__",
  ]);
  const ignoreFiles = new Set([
    ".gitignore",
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
  ]);

  const entries = readdirSync(dir, { withFileTypes: true });
  const lines: string[] = [];

  const sorted = entries.sort((a, b) => {
    if (a.isDirectory() && !b.isDirectory()) return -1;
    if (!a.isDirectory() && b.isDirectory()) return 1;
    return a.name.localeCompare(b.name);
  });

  for (const entry of sorted) {
    if (entry.name.startsWith(".")) continue;
    if (ignoreDirs.has(entry.name)) continue;
    if (ignoreFiles.has(entry.name)) continue;

    if (entry.isDirectory()) {
      lines.push(`${prefix}${entry.name}/`);
      lines.push(
        ...getDirectoryTree(join(dir, entry.name), prefix + "  ").split("\n"),
      );
    } else {
      lines.push(`${prefix}${entry.name}`);
    }
  }

  return lines.join("\n");
}

export function expandHome(filepath: string): string {
  if (filepath.startsWith("~/")) {
    return join(homedir(), filepath.slice(2));
  }
  return filepath;
}
