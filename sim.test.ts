import assert from "node:assert/strict";
import test from "node:test";
import { PRESETS, createInitialState, stepSimulation } from "./sim.ts";

test("healthy preset delivers all packets without drops", () => {
  let state = createInitialState();
  for (let i = 0; i < 10; i++) {
    state = stepSimulation(state, PRESETS.healthy!);
  }
  assert.equal(state.dropped, 0);
  assert.equal(state.delivered, 20);
  assert.equal(state.queue, 0);
});
