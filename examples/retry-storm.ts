import { PRESETS, createInitialState, stepSimulation } from "../sim.ts";

const withRetries = PRESETS.retry_storm!;
const withoutRetries = { ...withRetries, retryOnDrop: false };
let storm = createInitialState();
let control = createInitialState();

console.log("Tick | Queue | Delivered | Drops with retries | Drops without retries");
for (let tick = 1; tick <= 8; tick++) {
  storm = stepSimulation(storm, withRetries);
  control = stepSimulation(control, withoutRetries);
  console.log(`${tick} | ${storm.queue} | ${storm.delivered} | ${storm.dropped} | ${control.dropped}`);
}
