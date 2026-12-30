import { animate } from "motion";
import { register } from "./shared.ts";

register({
  start: (elements, ms) => void animate(elements, { x: 300 }, { duration: ms / 1000, ease: "easeOut" }),
  sequence(elements) {
    const controls = animate(
      elements.map((element, i) => [element, { x: 300 }, { duration: 0.4, ease: "easeOut", at: i / 100 }]),
    );
    controls.pause();
    return (ms) => void (controls.time = ms / 1000);
  },
});
