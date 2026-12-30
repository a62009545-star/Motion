export type Library = {
  /** Moves every element 300 px over `ms`, with an ease-out, straight away. */
  start(elements: HTMLElement[], ms: number): void;
  /** Builds a paused sequence in which element i starts at i × 10 ms and moves for 400 ms. Returns a jump function. */
  sequence?(elements: HTMLElement[]): (ms: number) => void;
};

declare global {
  interface Window {
    bench: { start(count: number, ms: number): Promise<number>; seek(count: number, jumps: number): Promise<void> };
    benchReady?: () => Promise<void>;
  }
}

function makeElements(count: number) {
  const host = document.querySelector("#host")!;
  host.replaceChildren(
    ...Array.from({ length: count }, () => Object.assign(document.createElement("i"), { className: "dot" })),
  );
  return [...host.children] as HTMLElement[];
}

const painted = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => resolve();
      channel.port2.postMessage(0);
    }),
  );

export function register(library: Library) {
  window.bench = {
    async start(count, ms) {
      const elements = makeElements(count);
      await painted();
      await painted();
      const from = performance.now();
      library.start(elements, ms);
      await painted();
      return performance.now() - from;
    },
    async seek(count, jumps) {
      const elements = makeElements(count);
      const jump = library.sequence!(elements);
      const total = count * 10 + 400;
      const show = async (time: number) => {
        // In a frame callback, because the browser's script timer leaves out promise callbacks.
        await new Promise<void>((resolve) => requestAnimationFrame(() => (jump(time), resolve())));
        await painted();
        // A library can move things with `transform` or `translate`.
        const { transform, translate } = getComputedStyle(elements[500]!);
        return new DOMMatrix(transform).m41 + (parseFloat(translate) || 0);
      };
      // Reach the end once, so work done only on a first visit isn't counted.
      await show(total);
      // Element 500 starts at 5,000 ms, so it must be still before that and moved after.
      if ((await show(4000)) > 1 || (await show(6000)) < 299) {
        throw new Error("This library didn't jump to the right place.");
      }
      await window.benchReady?.();
      for (let i = 0; i < jumps; i++) await show((i * 7919) % total);
    },
  };
}
