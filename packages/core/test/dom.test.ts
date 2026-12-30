// @vitest-environment happy-dom
import { beforeEach, expect, it } from "vitest";
import { mount } from "../src/dom.ts";
import { createLog, createPlayer, createScene } from "../src/index.ts";
import { ManualClock } from "./helpers.ts";

const scene = createScene({
  nodes: { client: { values: { x: 0, glow: 0 } }, api: {} },
  on: {
    ask: (_, s) => {
      s.packet("client", "api", { duration: 100, ease: (p) => p });
      s.state("api", "busy", { delay: 100 });
      s.to("client", { x: 10, glow: 1 }, { duration: 100, ease: (p) => p });
    },
    answer: (_, s) => s.packet("api", "client", { duration: 100, ease: (p) => p }),
  },
});

let root: HTMLElement;
beforeEach(() => {
  document.body.innerHTML = `<div id="r">
    <div data-flow-node="client"></div><div data-flow-link="client api"></div>
    <div data-flow-node="api"><b data-flow-label></b></div></div>`;
  root = document.querySelector("#r")!;
});

function setup(reducedMotion: boolean) {
  const log = createLog();
  log.push({ type: "ask", at: 0 });
  log.push({ type: "answer", at: 200 });
  const player = createPlayer({ log, scene, clock: new ManualClock() });
  const unmount = mount(player, root, { reducedMotion, pauseOffscreen: false, labels: { busy: "Working" } });
  return { player, unmount };
}
const carriers = () => [...root.querySelectorAll<HTMLElement>("[data-flow-packet]")].map((p) => p.parentElement!.style.transform);

it("draws states, labels, values and packets both ways", () => {
  const { player } = setup(false);
  const client = root.querySelector<HTMLElement>('[data-flow-node="client"]')!;
  player.seek(25);
  expect(carriers()).toEqual(["translateX(25%)"]);
  expect(client.style.transform).toBe("translateX(2.5px)");
  expect(client.style.getPropertyValue("--glow")).toBe("0.25");
  player.seek(100);
  expect(carriers()).toEqual([]);
  expect(root.querySelector("[data-flow-label]")!.textContent).toBe("Working");
  player.seek(225);
  expect(carriers()).toEqual(["translateX(75%)"]);
  player.seek(25);
  expect(carriers()).toEqual(["translateX(25%)"]);
  expect(root.querySelector("[data-flow-label]")!.textContent).toBe("idle");
});

it("highlights the link instead of moving a packet for reduced motion", () => {
  const { player } = setup(true);
  player.seek(25);
  expect(carriers()).toEqual([]);
  expect(root.querySelector("[data-flow-link]")!.hasAttribute("data-active")).toBe(true);
  player.seek(150);
  expect(root.querySelector("[data-flow-link]")!.hasAttribute("data-active")).toBe(false);
});

it("cleans up", () => {
  const { player, unmount } = setup(false);
  player.seek(25);
  unmount();
  expect(carriers()).toEqual([]);
  player.seek(225);
  expect(carriers()).toEqual([]);
});
