import assert from "node:assert/strict";
import test from "node:test";
import { PRESETS, createInitialState, stepSimulation, type SimConfig } from "./sim.ts";

test("healthy preset delivers all packets without drops", () => {
  let state = createInitialState();
  for (let i = 0; i < 10; i++) {
    state = stepSimulation(state, PRESETS.healthy!);
  }
  assert.equal(state.dropped, 0);
  assert.equal(state.delivered, 20);
  assert.equal(state.queue, 0);
});

test("retries triple the drop count while delivery holds steady", () => {
  const config = PRESETS.retry_storm!;
  const noRetry = { ...config, retryOnDrop: false };
  let storm = createInitialState();
  let control = createInitialState();
  for (let tick = 1; tick <= 8; tick++) {
    storm = stepSimulation(storm, config);
    control = stepSimulation(control, noRetry);
    assert.equal(storm.delivered, control.delivered);
    assert.ok(storm.queue <= config.maxQueueDepth);
    if (tick === 4) {
      assert.equal(storm.dropped, 2);
      assert.equal(control.dropped, 2);
      assert.equal(storm.retried, 2);
    }
  }
  assert.equal(storm.queue, 6);
  assert.equal(storm.delivered, 16);
  assert.equal(storm.dropped, 30);
  assert.equal(control.dropped, 10);
});

test("rejects invalid packet rates and queue bounds", () => {
  for (const patch of [
    { arrivalRate: -1 },
    { arrivalRate: Number.NaN },
    { serverCapacity: 0 },
    { serverCapacity: Number.POSITIVE_INFINITY },
    { maxQueueDepth: 0 },
    { maxQueueDepth: Number.NaN },
  ]) {
    const config: SimConfig = { ...PRESETS.healthy!, ...patch };
    assert.throws(() => stepSimulation(createInitialState(), config), RangeError);
  }
});
