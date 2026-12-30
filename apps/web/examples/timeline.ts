import {
  createPlayer,
  createSequence,
  easeInOut,
} from "@flowmotion/core";

export function createDemo() {
  const sequence = createSequence({
    nodes: {
      build: { values: { done: 0 } },
      test: { values: { done: 0 } },
      ship: { values: { done: 0 } },
    },
    steps: [
      {
        at: 0,
        name: "Build",
        run: (s) =>
          s.to(
            "build",
            { done: 1 },
            { duration: 1400, ease: easeInOut },
          ),
      },
      {
        at: 1000,
        name: "Test",
        run: (s) =>
          s.to(
            "test",
            { done: 1 },
            { duration: 1800, ease: easeInOut },
          ),
      },
      {
        at: 2800,
        name: "Ship",
        run: (s) =>
          s.to(
            "ship",
            { done: 1 },
            { duration: 800, ease: easeInOut },
          ),
      },
    ],
  });

  return createPlayer({ ...sequence, startAt: 1900 });
}
