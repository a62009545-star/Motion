import {
  createPlayer,
  createSequence,
  stagger,
} from "@flowmotion/core";

type Origin = "start" | "center" | "end";

export function createDemo({
  from = "center",
  each = 60,
}: { from?: Origin; each?: number } = {}) {
  const ids = Array.from(
    { length: 12 },
    (_, i) => `bar${i}`,
  );
  const delays = stagger(ids.length, { each, from });
  const sequence = createSequence({
    nodes: Object.fromEntries(
      ids.map((id) => [id, { values: { done: 0.1 } }]),
    ),
    steps: [
      {
        at: 0,
        name: "Rise",
        run: (s) =>
          ids.forEach((id, i) =>
            s.to(
              id,
              { done: 1 },
              { duration: 500, delay: delays[i] ?? 0 },
            ),
          ),
      },
    ],
  });

  return createPlayer({ ...sequence, startAt: 420 });
}
