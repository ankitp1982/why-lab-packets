# Why Lab Packets

Open `index.html` in a browser. Choose **Break Primary Cable** and step four ticks. The backup link has delivered four packets. Eight packets fill the queue with zero drops. On the next tick, the queue starts dropping packets.

**Trigger Retry Storm** resets the scenario and retries dropped packets. After eight ticks, 16 packets have reached the server and 30 have been dropped. The status counters let you follow both outcomes as you step.

## Reproduce the retry storm without the browser

```sh
node examples/retry-storm.ts
```

Both runs start empty and receive four new packets per tick. The server can
process two per tick and the queue holds six. Only one run retries drops.
At tick four both runs have dropped two packets. By tick eight both have
served 16, but the retry run has 30 cumulative drop events versus 10 in the
control. Those totals count drops of retried packets too.

Run the TypeScript engine and Canvas parity tests with Node 24.

```sh
node --test *.test.ts
```

## License

MIT
