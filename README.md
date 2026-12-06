# Why Lab Packets

Open `index.html` in a browser. Choose **Break Primary Cable** and step four ticks. The backup link has delivered four packets. Eight packets fill the queue with zero drops. On the next tick, the queue starts dropping packets.

**Trigger Retry Storm** resets the scenario and retries dropped packets. After eight ticks, 16 packets have reached the server and 30 have been dropped. The status counters let you follow both outcomes as you step.

Run the TypeScript engine and Canvas parity tests with Node 24.

```sh
node --test *.test.ts
```

## License

MIT
