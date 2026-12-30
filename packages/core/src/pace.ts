/** Limits on the time between two events on screen, in milliseconds. */
export type Pace = {
  /** Shorter gaps are stretched to this. */
  min?: number;
  /** Longer gaps are shortened to this. */
  max?: number;
};

export type PaceLimits = { min: number; max: number };

export function paceLimits({ min = 0, max = Infinity }: Pace = {}): PaceLimits {
  if (!(min >= 0) || !(max >= min)) {
    throw new RangeError(`Pace needs 0 <= min <= max, but got min ${min} and max ${max}.`);
  }
  return { min, max };
}

/** The gap to show for a real gap. It looks only backwards, so live and replay agree. */
export function pacedGap(gap: number, { min, max }: PaceLimits): number {
  return Math.min(max, Math.max(min, gap));
}
