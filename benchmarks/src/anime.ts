import { animate, createTimeline } from "animejs";
import { register } from "./shared.ts";

register({
  start: (elements, ms) => void animate(elements, { x: 300, duration: ms, ease: "outCubic" }),
  sequence(elements) {
    const timeline = createTimeline({ autoplay: false });
    elements.forEach((element, i) => timeline.add(element, { x: 300, duration: 400, ease: "outCubic" }, i * 10));
    return (ms) => void timeline.seek(ms);
  },
});
