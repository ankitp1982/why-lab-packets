export interface SimConfig {
  arrivalRate: number;       // new packets per tick (0..10)
  serverCapacity: number;    // packets processed per tick (1..10)
  maxQueueDepth: number;     // buffer size before tail drop (1..30)
  retryOnDrop: boolean;      // whether dropped packets trigger retries
  primaryCableUp: boolean;   // if false, traffic reroutes over slower backup path
}

export interface SimState {
  tick: number;
  queue: number;
  delivered: number;
  dropped: number;
  retried: number;
  inFlightBackup: number;
}

export const PRESETS: Record<string, SimConfig> = {
  healthy: {
    arrivalRate: 2,
    serverCapacity: 3,
    maxQueueDepth: 10,
    retryOnDrop: false,
    primaryCableUp: true,
  },
  broken_cable: {
    arrivalRate: 3,
    serverCapacity: 2,
    maxQueueDepth: 8,
    retryOnDrop: false,
    primaryCableUp: false,
  },
  retry_storm: {
    arrivalRate: 4,
    serverCapacity: 2,
    maxQueueDepth: 6,
    retryOnDrop: true,
    primaryCableUp: true,
  },
};

export function createInitialState(): SimState {
  return {
    tick: 0,
    queue: 0,
    delivered: 0,
    dropped: 0,
    retried: 0,
    inFlightBackup: 0,
  };
}

export function stepSimulation(state: SimState, cfg: SimConfig): SimState {
  if (
    !Number.isFinite(cfg.arrivalRate) ||
    !Number.isFinite(cfg.serverCapacity) ||
    !Number.isFinite(cfg.maxQueueDepth) ||
    cfg.arrivalRate < 0 ||
    cfg.serverCapacity < 1 ||
    cfg.maxQueueDepth < 1
  ) {
    throw new RangeError("Finite arrivalRate >= 0, serverCapacity >= 1, and maxQueueDepth >= 1 are required");
  }

  const effectiveCapacity = cfg.primaryCableUp
    ? cfg.serverCapacity
    : Math.max(1, Math.floor(cfg.serverCapacity / 2));

  // Cap per-tick retry burst at 2x arrivalRate so the canvas queue saturates visibly instead of overflowing to Infinity in 3 ticks
  const incoming = cfg.arrivalRate + (cfg.retryOnDrop ? Math.min(cfg.arrivalRate * 2, state.retried) : 0);
  const totalDemand = state.queue + incoming;

  const served = Math.min(totalDemand, effectiveCapacity);
  const unserved = totalDemand - served;
  const overflow = Math.max(0, unserved - cfg.maxQueueDepth);
  const remainingQueue = unserved - overflow;

  return {
    tick: state.tick + 1,
    queue: remainingQueue,
    delivered: state.delivered + served,
    dropped: state.dropped + overflow,
    retried: cfg.retryOnDrop ? overflow : 0,
    inFlightBackup: cfg.primaryCableUp ? 0 : served,
  };
}
