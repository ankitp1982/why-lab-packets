import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { PRESETS, createInitialState, stepSimulation } from "./sim.ts";

test("canvas controls report the engine's queue, delivery and drops", () => {
  const html = fs.readFileSync(new URL("./index.html", import.meta.url), "utf8");
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script);
  const stats = { textContent: "" };
  const canvas = {
    getContext: () => ({
      clearRect() {}, fillText() {}, beginPath() {}, moveTo() {}, lineTo() {},
      stroke() {}, fillRect() {},
    }),
  };
  const context = vm.createContext({
    document: { getElementById: (id: string) => id === "net" ? canvas : stats },
  });
  vm.runInContext(script, context);

  for (const [preset, config] of Object.entries(PRESETS)) {
    vm.runInContext(`setPreset("${preset}")`, context);
    let state = createInitialState();
    for (let tick = 0; tick < 8; tick++) {
      state = stepSimulation(state, config);
      vm.runInContext("stepOnce()", context);
      assert.equal(stats.textContent,
        `Tick ${state.tick} | Queue ${state.queue}/${config.maxQueueDepth} | Delivered ${state.delivered} | Dropped ${state.dropped}`);
    }
  }
});
