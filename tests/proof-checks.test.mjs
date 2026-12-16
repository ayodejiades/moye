import test from "node:test";
import assert from "node:assert/strict";
import { runProofChecks } from "../lib/proof-checks.ts";

test("every rule shown on /proof holds", () => {
  const checks = runProofChecks();
  assert.equal(checks.length, 4);
  assert.deepEqual(checks.filter((c) => !c.passed).map((c) => c.id), []);
});
