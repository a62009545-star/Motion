import { blurIn, fadeIn, hover, inView, popIn, shake, slideIn, stagger, timeline } from "../src/index.ts";

const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!;
const effects = { fadeIn, slideIn, popIn, blurIn, shake };
type Effect = keyof typeof effects;

// The headline.
const speed = find<HTMLInputElement>("#speed");
const gap = find<HTMLInputElement>("#gap");
const springy = find<HTMLInputElement>("#spring");
const words = "#headline span";
let effect: Effect = "slideIn";

function playHeadline() {
  const duration = speed.valueAsNumber;
  const each = gap.valueAsNumber;
  const spring = springy.checked;
  // Pop is a spring already, so an exact length has to switch that off.
  const pace = spring ? { spring: { damping: 12 } } : { duration, spring: false };
  effects[effect](words, { ...pace, delay: stagger(each) });

  const off = effect === "popIn" ? ", spring: false" : "";
  const settings = spring ? "spring: { damping: 12 }" : `duration: ${duration}${off}`;
  find("#headline-code").textContent = `${effect}("h1 span", { ${settings}, delay: stagger(${each}) });`;
  find("#speed-text").textContent = spring ? "set by the spring" : `${duration} ms`;
  find("#gap-text").textContent = `${each} ms`;
  speed.disabled = spring;
  for (const button of document.querySelectorAll<HTMLElement>("[data-effect]")) {
    button.setAttribute("aria-pressed", String(button.dataset.effect === effect));
  }
}
for (const button of document.querySelectorAll<HTMLElement>("[data-effect]")) {
  button.onclick = () => {
    effect = button.dataset.effect as Effect;
    playHeadline();
  };
}
for (const input of [speed, gap, springy]) input.oninput = playHeadline;
playHeadline();

// The list.
function playList(from: "start" | "center" | "end") {
  slideIn("#list li", { from: "left", delay: stagger(90, { from }) });
  const origin = from === "start" ? "" : `, { from: "${from}" }`;
  find("#list-code").textContent = `slideIn("li", { from: "left", delay: stagger(90${origin}) });`;
}
for (const button of document.querySelectorAll<HTMLElement>("[data-from]")) {
  button.onclick = () => playList(button.dataset.from as "start" | "center" | "end");
}
find("#list-code").textContent = `slideIn("li", { from: "left", delay: stagger(90) });`;
inView("#list", () => playList("start"));

// Hover.
const [lift, grow, tilt] = document.querySelectorAll(".thing");
hover(lift, { y: -14 });
hover(grow, { scale: 1.15 });
hover(tilt, { rotate: -6, backgroundColor: "#ff5a1f" });

// The sequence.
const steps = timeline({ autoplay: false })
  .add("#card", { y: [80, 0], opacity: [0, 1] })
  .add("#tick", { scale: [0, 1], rotate: [-90, 0] }, { spring: true })
  .add("#paid", { x: [-30, 0], opacity: [0, 1] }, { gap: -400 })
  .add("#sum", { opacity: [0, 1] });
const scrub = find<HTMLInputElement>("#scrub");
const play = find<HTMLButtonElement>("#play");
scrub.max = String(steps.duration);
steps.onChange(() => {
  scrub.value = String(steps.time);
  play.textContent = steps.playing ? "Pause" : "Play";
});
play.onclick = () => (steps.playing ? steps.pause() : steps.play());
find<HTMLElement>("#reverse").onclick = () => steps.reverse();
scrub.oninput = () => {
  const time = scrub.valueAsNumber;
  steps.pause().seek(time);
};
inView(".scene", () => steps.play(), { amount: 0.6 });

inView("#seen", (element) => blurIn(element, { duration: 1100 }));
