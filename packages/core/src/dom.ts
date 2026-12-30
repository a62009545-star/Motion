import type { EventMap } from "./log.ts";
import type { Player } from "./player.ts";
import type { NodeFrame } from "./scene.ts";

export type MountOptions = {
  /** Text for each state, written to the node's `[data-flow-label]` element. */
  labels?: Record<string, string>;
  /** "auto" follows the visitor's system setting. Default "auto". */
  reducedMotion?: "auto" | boolean;
  /** Stops the clock while the root is off screen. Default true. */
  pauseOffscreen?: boolean;
};

const transforms = [
  ["x", "px"],
  ["y", "px"],
  ["rotate", "deg"],
  ["scale", ""],
] as const;

/**
 * Draws a player onto existing markup:
 *
 * - `data-flow-node="api"` gets `data-state`, and its values as styles
 * - `data-flow-label` inside a node gets the state's text
 * - `data-flow-link="client api"` holds packets in both directions, and gets
 *   `data-active` while one is travelling. Add `data-flow-axis="y"` if it runs down the page.
 *
 * Packets are `data-flow-packet` elements that you style. Returns a function that undoes it all.
 */
export function mount<E extends EventMap>(player: Player<E>, root: Element | null, options: MountOptions = {}): () => void {
  if (!root) throw new TypeError("mount needs an element, but got null. Check the selector, and that the element exists by now.");
  const { labels = {}, reducedMotion = "auto", pauseOffscreen = true } = options;
  const undo: (() => void)[] = [];

  const nodes = new Map<string, { element: HTMLElement | SVGElement; label: Element | null; drawn: Record<string, string> }[]>();
  for (const element of root.querySelectorAll<HTMLElement | SVGElement>("[data-flow-node]")) {
    const id = element.dataset.flowNode!;
    nodes.set(id, [...(nodes.get(id) ?? []), { element, label: element.querySelector("[data-flow-label]"), drawn: {} }]);
  }

  const links = new Map<string, { element: HTMLElement; vertical: boolean; reversed: boolean }>();
  for (const element of root.querySelectorAll<HTMLElement>("[data-flow-link]")) {
    const [from, to] = element.dataset.flowLink!.split(" ");
    const vertical = element.dataset.flowAxis === "y";
    links.set(`${from} ${to}`, { element, vertical, reversed: false });
    links.set(`${to} ${from}`, { element, vertical, reversed: true });
  }

  const packets = new Map<number, HTMLElement>();

  function draw() {
    const frame = player.frame;

    for (const [id, targets] of nodes) {
      const node = frame.nodes[id];
      if (!node) continue;
      const styles = nodeStyles(node);
      for (const { element, label, drawn } of targets) {
        if (element.dataset.state !== node.state) element.dataset.state = node.state;
        const text = labels[node.state] ?? node.state;
        if (label && label.textContent !== text) label.textContent = text;
        for (const name in styles) {
          const value = styles[name]!;
          if (drawn[name] === value) continue;
          drawn[name] = value;
          element.style.setProperty(name, value);
        }
      }
    }

    const active = new Set<HTMLElement>();
    const shown = new Set<number>();
    for (const { id, from, to, progress, label } of frame.packets) {
      const link = links.get(`${from} ${to}`);
      if (!link) continue;
      active.add(link.element);
      if (frame.reduced) continue;
      shown.add(id);
      let packet = packets.get(id);
      if (!packet) {
        packet = document.createElement("span");
        packet.dataset.flowPacket = label ?? "";
        // The carrier fills the link, so moving it by its own size moves the packet along the link.
        const carrier = document.createElement("span");
        carrier.style.cssText = "position:absolute;inset:0;pointer-events:none";
        carrier.append(packet);
        link.element.append(carrier);
        packets.set(id, packet);
      }
      const place = `${(link.reversed ? 1 - progress : progress) * 100}%`;
      packet.parentElement!.style.transform = link.vertical ? `translateY(${place})` : `translateX(${place})`;
    }
    for (const [id, packet] of packets) {
      if (shown.has(id)) continue;
      packet.parentElement!.remove();
      packets.delete(id);
    }
    for (const { element } of links.values()) element.toggleAttribute("data-active", active.has(element));
  }

  if (reducedMotion === "auto") {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => player.setReducedMotion(query.matches);
    query.addEventListener("change", update);
    undo.push(() => query.removeEventListener("change", update));
    update();
  } else {
    player.setReducedMotion(reducedMotion);
  }

  if (pauseOffscreen && typeof IntersectionObserver === "function") {
    let resume: (() => void) | undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.at(-1)!.isIntersecting;
      if (visible) {
        resume?.();
        resume = undefined;
      } else {
        resume ??= player.suspend();
      }
    });
    observer.observe(root);
    undo.push(() => {
      observer.disconnect();
      resume?.();
    });
  }

  undo.push(player.subscribe(draw));
  draw();

  return () => {
    for (const step of undo) step();
    for (const packet of packets.values()) packet.parentElement!.remove();
    packets.clear();
  };
}

/** The styles for a node's values: a transform, opacity, and a `--name` variable for anything else. */
export function nodeStyles({ values }: NodeFrame): Record<string, string> {
  const styles: Record<string, string> = {};
  const transform: string[] = [];
  for (const [name, unit] of transforms) {
    const value = values[name];
    if (value !== undefined) transform.push(`${name === "x" || name === "y" ? `translate${name.toUpperCase()}` : name}(${value}${unit})`);
  }
  if (transform.length > 0) styles.transform = transform.join(" ");
  for (const [name, value] of Object.entries(values)) {
    if (name === "opacity") styles.opacity = String(value);
    else if (!transforms.some(([key]) => key === name)) styles[`--${name}`] = String(value);
  }
  return styles;
}
