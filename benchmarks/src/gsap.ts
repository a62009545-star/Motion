import { gsap } from "gsap";
import { register } from "./shared.ts";

register({
  start: (elements, ms) => void gsap.to(elements, { x: 300, duration: ms / 1000, ease: "power2.out" }),
  sequence(elements) {
    const timeline = gsap.timeline({ paused: true });
    elements.forEach((element, i) => timeline.to(element, { x: 300, duration: 0.4, ease: "power2.out" }, i / 100));
    return (ms) => void timeline.seek(ms / 1000);
  },
});
