/** Index of the first item that starts after `time`, in a list sorted by start. */
export function firstAfter<T>(items: readonly T[], time: number, startOf: (item: T) => number): number {
  let low = 0;
  let high = items.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (startOf(items[middle]!) <= time) low = middle + 1;
    else high = middle;
  }
  return low;
}

export const byStart = (item: { start: number }): number => item.start;
