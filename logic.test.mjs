import test from "node:test";
import assert from "node:assert/strict";
import { plan, regions, distance } from "./logic.mjs";
test("failover switches active region", () => {
  assert.equal(plan(regions[0], regions[1], 2, true).active, regions[1]);
  assert.equal(distance(regions[0], regions[0]), 0);
});
test("invalid plans", () =>
  assert.throws(() => plan(regions[0], regions[0], 2, false)));
