import { createPlayer, createSequence } from "@flowmotion/core";
import { mount } from "@flowmotion/core/dom";
const run = createSequence({ nodes: ["a"], steps: [{ at: 0, run: (s) => s.to("a", { x: 300 }) }] });
const player = createPlayer(run);
mount(player, document.querySelector("#a"));
player.play();
