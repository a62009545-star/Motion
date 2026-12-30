/** Takes progress from 0 to 1 and returns eased progress. */
export type Easing = (progress: number) => number;

/** The same curve as CSS `cubic-bezier()`. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): Easing {
  if (!(x1 >= 0 && x1 <= 1 && x2 >= 0 && x2 <= 1)) {
    throw new RangeError(`cubicBezier needs x1 and x2 from 0 to 1, but got ${x1} and ${x2}.`);
  }
  const axis = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (progress) => {
    if (progress <= 0) return 0;
    if (progress >= 1) return 1;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 40; i++) {
      const middle = (low + high) / 2;
      if (axis(x1, x2, middle) < progress) low = middle;
      else high = middle;
    }
    return axis(y1, y2, (low + high) / 2);
  };
}

export const linear: Easing = (p) => p;
export const easeIn: Easing = (p) => p ** 3;
export const easeOut: Easing = (p) => 1 - (1 - p) ** 3;
export const easeInOut: Easing = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);
