import {
  createPlayer,
  createSequence,
} from "@flowmotion/core";

export function createDemo({
  stiffness = 170,
  damping = 12,
} = {}) {
  const spring = { stiffness, damping };
  const sequence = createSequence({
    nodes: { box: { values: { at: 0 } } },
    steps: [
      {
        at: 0,
        name: "Go right",
        run: (s) => s.to("box", { at: 1 }, { spring }),
      },
      // Interrupts the first move. The box keeps its speed and turns around.
      {
        at: 180,
        name: "Change of plan",
        run: (s) => s.to("box", { at: 0.3 }, { spring }),
      },
      {
        at: 2200,
        name: "Go home",
        run: (s) => s.to("box", { at: 0 }, { spring }),
      },
    ],
  });

  return createPlayer({ ...sequence, startAt: 180 });
}
