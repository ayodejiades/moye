import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

// The product promise: no clock on a question. This reads the lesson path and fails if a timer appears.
const files = [
  "app/lesson/page.tsx",
  "app/lesson/[id]/page.tsx",
  ...readdirSync("components/lesson").map((f) => `components/lesson/${f}`),
  ...readdirSync("lib").filter((f) => /^lesson-/.test(f)).map((f) => `lib/${f}`),
];

test("[no timers] nothing on the lesson path sets a timer or counts time down", () => {
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    assert.ok(!/\bsetInterval\s*\(/.test(text), `${file} uses setInterval`);
    assert.ok(!/\bsetTimeout\s*\(/.test(text), `${file} uses setTimeout`);
    assert.ok(!/countdown|timeLeft|secondsLeft/i.test(text), `${file} mentions a countdown`);
  }
});
