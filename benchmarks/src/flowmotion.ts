import { createPlayer, createSequence } from "@flowmotion/core";
import { mount } from "@flowmotion/core/dom";
import { register } from "./shared.ts";

const prepare = (elements: HTMLElement[]) => {
  elements.forEach((element, i) => (element.dataset.flowNode = `n${i}`));
  return Object.fromEntries(elements.map((_, i) => [`n${i}`, { values: { x: 0 } }]));
};

register({
  start(elements, ms) {
    const nodes = prepare(elements);
    const run = createSequence({
      nodes,
      steps: [{ at: 0, run: (s) => elements.forEach((_, i) => s.to(`n${i}`, { x: 300 }, { duration: ms })) }],
    });
    const player = createPlayer(run);
    mount(player, document.querySelector("#host"));
    player.play();
  },
  sequence(elements) {
    const run = createSequence({
      nodes: prepare(elements),
      steps: elements.map((_, i) => ({ at: i * 10, run: (s) => s.to(`n${i}`, { x: 300 }, { duration: 400 }) })),
    });
    const player = createPlayer(run);
    mount(player, document.querySelector("#host"));
    return player.seek;
  },
});
