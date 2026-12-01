import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { REVIEW, validateReview } from "./review.ts";

export const DEFAULT_OUT = "/output/entry.txt";

export function parseOutPath(argv: readonly string[]): string {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--out") {
      const next = argv[i + 1];
      if (!next) throw new Error("--out requires a path");
      return next;
    }
    if (arg.startsWith("--out=")) {
      const value = arg.slice("--out=".length);
      if (!value) throw new Error("--out requires a path");
      return value;
    }
  }
  return DEFAULT_OUT;
}

export function writeEntry(outPath: string, text: string): void {
  validateReview(text);
  const dir = dirname(outPath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(outPath, text, { encoding: "utf8", mode: 0o644 });
  chmodSync(outPath, 0o644);
}

export function runCli(argv: readonly string[]): string {
  const outPath = parseOutPath(argv);
  writeEntry(outPath, validateReview(REVIEW));
  return outPath;
}
