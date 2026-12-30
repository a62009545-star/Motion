import { animate, timeline } from "flowmotion";
import { register } from "./shared.ts";

register({
  start: (elements, ms) => void animate(elements, { x: 300 }, { duration: ms }),
  sequence(elements) {
    const run = timeline({ autoplay: false });
    elements.forEach((element, i) => run.add(element, { x: 300 }, { at: i * 10, duration: 400 }));
    return (ms) => void run.seek(ms);
  },
});
