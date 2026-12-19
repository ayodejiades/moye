import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const hasSource = existsSync("content/skills/levels.json");

test("M01 generator output is built from fixed parts, so it cannot silently keep stale text", { skip: !hasSource && "content/ is local only and absent here" }, () => {
  const out = execFileSync("node", ["--import", "tsx", "tools/build-content.ts", "--check"], { encoding: "utf8" });
  assert.match(out, /passed/);
});

test("M01 generated file carries no placeholder and its parts exist", () => {
  const text = readFileSync("lib/content.generated.ts", "utf8");
  assert.ok(!text.includes("__CONTENT_"));
  assert.ok(existsSync("tools/content-parts/prologue.txt"));
  assert.ok(existsSync("tools/content-parts/epilogue.txt"));
});
