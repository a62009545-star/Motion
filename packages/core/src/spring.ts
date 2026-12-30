export type SpringOptions = {
  /** Pull towards the target. Default 170. */
  stiffness?: number;
  /** Resistance. Default 26, which settles without overshooting. */
  damping?: number;
  /** Default 1. */
  mass?: number;
};

/** Velocity is in units per second. */
export type Motion = { value: number; velocity: number };

export type Spring = {
  /** Position and speed `elapsed` milliseconds after the start. */
  at(elapsed: number): Motion;
  /** Milliseconds until the spring has settled. */
  readonly duration: number;
};

/** Share of the total movement below which a spring counts as settled. */
const REST = 0.0005;

/**
 * Solves the spring equation directly, so any moment can be read
 * without stepping through the ones before it.
 */
export function spring(from: number, to: number, velocity = 0, options: SpringOptions = {}): Spring {
  const { stiffness = 170, damping = 26, mass = 1 } = options;
  if (!(stiffness > 0 && damping > 0 && mass > 0)) {
    throw new RangeError("A spring needs stiffness, damping and mass above 0.");
  }

  const distance = from - to;
  const natural = Math.sqrt(stiffness / mass);
  const decay = damping / (2 * mass);
  const gap = decay * decay - natural * natural;

  let solve: (s: number) => [offset: number, velocity: number];
  /** Never less than the true offset, and it only shrinks after `peak`. */
  let bound: (s: number) => number;
  let peak = 0;

  if (Math.abs(gap) < 1e-9 * natural * natural) {
    const b = velocity + decay * distance;
    solve = (s) => {
      const e = Math.exp(-decay * s);
      return [e * (distance + b * s), e * (b - decay * (distance + b * s))];
    };
    bound = (s) => Math.exp(-decay * s) * (Math.abs(distance) + Math.abs(b) * s);
    peak = 1 / decay;
  } else if (gap < 0) {
    const w = Math.sqrt(-gap);
    const b = (velocity + decay * distance) / w;
    solve = (s) => {
      const e = Math.exp(-decay * s);
      const cos = Math.cos(w * s);
      const sin = Math.sin(w * s);
      return [
        e * (distance * cos + b * sin),
        e * ((b * w - decay * distance) * cos - (distance * w + decay * b) * sin),
      ];
    };
    const size = Math.hypot(distance, b);
    bound = (s) => size * Math.exp(-decay * s);
  } else {
    const root = Math.sqrt(gap);
    const fast = -decay - root;
    // Equal to -decay + root, written to keep precision when damping is very high.
    const slow = (natural * natural) / fast;
    const a = (velocity - fast * distance) / (slow - fast);
    const b = distance - a;
    solve = (s) => {
      const x = a * Math.exp(slow * s);
      const y = b * Math.exp(fast * s);
      return [x + y, slow * x + fast * y];
    };
    bound = (s) => Math.abs(a) * Math.exp(slow * s) + Math.abs(b) * Math.exp(fast * s);
  }

  const rest = REST * Math.max(Math.abs(distance), Math.abs(velocity) / natural);
  const duration = rest === 0 ? 0 : settleTime(bound, rest, peak) * 1000;

  return {
    duration,
    at(elapsed) {
      if (elapsed >= duration) return { value: to, velocity: 0 };
      const [offset, speed] = solve(Math.max(0, elapsed) / 1000);
      return { value: to + offset, velocity: speed };
    },
  };
}

function settleTime(bound: (s: number) => number, rest: number, peak: number): number {
  let low = peak;
  let high = peak + 1;
  while (bound(high) > rest) {
    low = high;
    high *= 2;
  }
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2;
    if (bound(middle) > rest) low = middle;
    else high = middle;
  }
  return high;
}
