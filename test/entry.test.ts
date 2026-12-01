import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MAX_CHARS, REVIEW, validateReview } from "../src/review.ts";
import { DEFAULT_OUT, parseOutPath, runCli } from "../src/emit.ts";

test("review is a valid one-line entry", () => {
  assert.equal(validateReview(REVIEW), REVIEW);
  assert.ok([...REVIEW].length <= MAX_CHARS);
  assert.ok(!/[\r\n]/.test(REVIEW));
  assert.match(REVIEW, /^★☆☆☆☆ /);
  assert.match(REVIEW, /Earth/);
  assert.match(REVIEW, /shuts off at 4pm all winter/);
  assert.match(REVIEW, /never look directly at it\.$/);
});

test("validator rejects bad lines", () => {
  assert.throws(() => validateReview(""));
  assert.throws(() => validateReview("a\nb"));
  assert.throws(() => validateReview(" padded"));
  assert.throws(() => validateReview("x".repeat(MAX_CHARS + 1)));
});

test("parses --out forms", () => {
  assert.equal(parseOutPath([]), DEFAULT_OUT);
  assert.equal(parseOutPath(["--out", "a/b.txt"]), "a/b.txt");
  assert.equal(parseOutPath(["--out=c.txt"]), "c.txt");
  assert.throws(() => parseOutPath(["--out"]));
});

test("CLI writes the exact line deterministically", () => {
  const dir = mkdtempSync(join(tmpdir(), "earth-review-"));
  try {
    const out = join(dir, "nested", "entry.txt");
    for (const args of [["--out", out], [`--out=${out}`]]) {
      assert.equal(runCli(args), out);
      assert.equal(readFileSync(out, "utf8"), REVIEW);
      if (process.platform !== "win32") {
        assert.equal(statSync(out).mode & 0o777, 0o644);
      }
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
