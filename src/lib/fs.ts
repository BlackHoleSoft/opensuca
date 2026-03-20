import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
  statSync,
} from "node:fs";
import { join, resolve, dirname } from "node:path";
import { execSync } from "node:child_process";

export function readText(filePath: string): string {
  return readFileSync(filePath, "utf-8");
}

export function writeText(filePath: string, content: string): void {
  const dir = dirname(filePath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  writeFileSync(filePath, content, "utf-8");
}

export function readJSON<T>(filePath: string): T {
  return JSON.parse(readFileSync(filePath, "utf-8")) as T;
}

export function writeJSON(filePath: string, data: unknown): void {
  writeText(filePath, JSON.stringify(data, null, 2));
}

export function ensureDir(dirPath: string): void {
  if (!existsSync(dirPath)) {
    mkdirSync(dirPath, { recursive: true });
  }
}

export function fileExists(filePath: string): boolean {
  return existsSync(filePath);
}

export function dirExists(dirPath: string): boolean {
  return existsSync(dirPath) && statSync(dirPath).isDirectory();
}

export function listFiles(dir: string, recursive: boolean = false): string[] {
  const results: string[] = [];

  if (!existsSync(dir)) return results;

  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      if (recursive) {
        results.push(...listFiles(fullPath, true));
      }
    } else {
      results.push(fullPath);
    }
  }

  return results;
}

export function execCommand(
  cmd: string,
  cwd?: string,
): { stdout: string; stderr: string; status: number } {
  try {
    const stdout = execSync(cmd, {
      cwd: cwd ?? process.cwd(),
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
    });
    return { stdout, stderr: "", status: 0 };
  } catch (err) {
    const error = err as { stdout?: string; stderr?: string; status?: number };
    return {
      stdout: error.stdout ?? "",
      stderr: error.stderr ?? "",
      status: error.status ?? 1,
    };
  }
}

export function resolveProjectPath(
  projectDir: string,
  ...parts: string[]
): string {
  return resolve(process.cwd(), projectDir, ...parts);
}
