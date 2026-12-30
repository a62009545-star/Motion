import { animate, type Animation, type Options, type PlayOptions, type Props } from "./animation.ts";
import type { SpringOptions } from "./spring.ts";
import { atRest, type EffectName, type Hidden, type Presence, presence, toHidden } from "./presence.ts";
import { cssName, isPart, readCss, writePart } from "./style.ts";
import { findElements, type MotionElement, type Target } from "./target.ts";

/** Starts a group one after another. Use it as a `delay`. */
export function stagger(each: number, { from = "start" }: { from?: "start" | "center" | "end" } = {}) {
  return (index: number, count: number): number => {
    const last = count - 1;
    const distance = from === "start" ? index : from === "end" ? last - index : Math.abs(index - last / 2) - (last % 2) / 2;
    return distance * each;
  };
}

type EffectOptions = Options & PlayOptions;

export const fadeIn = (target: Target, options?: EffectOptions): Animation =>
  animate(target, { opacity: [0, 1] }, options);

export const blurIn = (target: Target, options?: EffectOptions): Animation =>
  animate(target, { opacity: [0, 1], blur: [16, 0] }, { duration: 700, ...options });

export const popIn = (target: Target, options?: EffectOptions): Animation =>
  animate(target, { opacity: [0, 1], scale: [0.6, 1] }, { spring: { stiffness: 320, damping: 18 }, ...options });

export function slideIn(
  target: Target,
  { from = "bottom", distance = 60, ...options }: EffectOptions & { from?: "left" | "right" | "top" | "bottom"; distance?: number } = {},
): Animation {
  const start = from === "left" || from === "top" ? -distance : distance;
  const move: Props = from === "left" || from === "right" ? { x: [start, 0] } : { y: [start, 0] };
  return animate(target, { opacity: [0, 1], ...move }, { duration: 600, ...options });
}

/** For getting attention, such as on a wrong password. */
export const shake = (target: Target, options?: EffectOptions): Animation =>
  animate(target, { x: [0, -12, 10, -7, 4, 0] }, { duration: 450, ...options });

export const fadeOut = (target: Target, options?: EffectOptions): Animation =>
  animate(target, { opacity: 0 }, { duration: 250, ...options });

export const blurOut = (target: Target, options?: EffectOptions): Animation =>
  animate(target, { opacity: 0, blur: 16 }, { duration: 300, ...options });

export const popOut = (target: Target, options?: EffectOptions): Animation =>
  animate(target, { opacity: 0, scale: 0.6 }, { duration: 200, ...options });

export function slideOut(
  target: Target,
  { to = "bottom", distance = 60, ...options }: EffectOptions & { to?: "left" | "right" | "top" | "bottom"; distance?: number } = {},
): Animation {
  const end = to === "left" || to === "top" ? -distance : distance;
  const move: Props = to === "left" || to === "right" ? { x: end } : { y: end };
  return animate(target, { opacity: 0, ...move }, { duration: 300, ...options });
}

const quick: Options = { spring: { stiffness: 420, damping: 28 } satisfies SpringOptions };

type Held = { active: Props[]; rest: Map<string, { value: string | number; inline?: string }> };
/** Everything holding an element, so letting go of a press while hovering returns to the hover. */
const holds = new WeakMap<Element, Held>();

/** Animates while something holds and goes back after. Returns a function that removes it. */
function whileActive(target: Target, props: Props, options: Options, on: readonly string[], off: readonly string[]) {
  const undo = findElements(target).map((element: MotionElement) => {
    let held = holds.get(element);
    if (!held) holds.set(element, (held = { active: [], rest: new Map() }));
    const { active, rest } = held;
    let running: Animation | undefined;

    const start = (event: Event) => {
      const { type } = event;
      if (type === "keydown") {
        const { key, repeat } = event as KeyboardEvent;
        if (repeat || (key !== "Enter" && key !== " ")) return;
      }
      // A mouse click also gives focus, and that shouldn't hold the effect on.
      if (type === "focus" && !element.matches(":focus-visible")) return;
      if (active.includes(props)) return;
      for (const name in props) {
        if (rest.has(name)) continue;
        const own = isPart(name) ? { value: atRest(name) } : { value: readCss(element, name), inline: element.style.getPropertyValue(cssName(name)) };
        rest.set(name, own);
      }
      active.push(props);
      running = animate(element, props, options);
    };
    /** Puts back what your stylesheet says, so a theme change later still works. */
    const settle = () => {
      if (active.length > 0) return;
      for (const [name, { inline }] of rest) if (inline !== undefined) element.style.setProperty(cssName(name), inline);
      rest.clear();
    };
    const stop = () => {
      if (!active.includes(props)) return;
      active.splice(active.indexOf(props), 1);
      const back: Props = {};
      for (const name in props) back[name] = active.findLast((other) => name in other)?.[name] ?? rest.get(name)!.value;
      const mine = (running = animate(element, back, options));
      void mine.finished.then(() => {
        if (running !== mine) return;
        running = undefined;
        settle();
      });
    };
    for (const type of on) element.addEventListener(type, start);
    for (const type of off) element.addEventListener(type, stop);
    return () => {
      for (const type of on) element.removeEventListener(type, start);
      for (const type of off) element.removeEventListener(type, stop);
      if (active.includes(props)) active.splice(active.indexOf(props), 1);
      running?.cancel();
      if (active.length === 0) for (const name of rest.keys()) if (isPart(name)) writePart(element, name, atRest(name));
      settle();
    };
  });
  return () => undo.forEach((step) => step());
}

/** Animates while the pointer is over an element, or while it has keyboard focus. */
export const hover = (target: Target, props: Props, options: Options = quick): (() => void) =>
  whileActive(target, props, options, ["pointerenter", "focus"], ["pointerleave", "blur"]);

/** Animates while an element is pressed, by pointer or with Enter and Space. */
export const press = (target: Target, props: Props = { scale: 0.94 }, options: Options = quick): (() => void) =>
  whileActive(target, props, options, ["pointerdown", "keydown"], ["pointerup", "pointerleave", "pointercancel", "keyup", "blur"]);

/** Calls back with the elements that came into view together. */
function watch(target: Target, amount: number, enter: (elements: Element[]) => void): () => void {
  const observer = new IntersectionObserver(
    (entries) => {
      const seen = entries.filter(
        ({ isIntersecting, intersectionRatio, intersectionRect, rootBounds }) =>
          isIntersecting &&
          // Something very tall may never show 30% of itself, so half a screen is enough.
          (intersectionRatio >= amount || intersectionRect.height >= (rootBounds?.height ?? innerHeight) / 2),
      );
      for (const { target } of seen) observer.unobserve(target);
      if (seen.length > 0) enter(seen.map(({ target }) => target));
    },
    { threshold: Array.from({ length: 11 }, (_, i) => (amount * i) / 10) },
  );
  for (const element of findElements(target)) observer.observe(element);
  return () => observer.disconnect();
}

/** Calls you once for each element, when it scrolls into view. Returns a function that stops it. */
export const inView = (target: Target, enter: (element: Element) => void, { amount = 0.3 } = {}): (() => void) =>
  watch(target, amount, (elements) => elements.forEach(enter));

export type RevealOptions = Options & {
  /** An effect, or the values to start from. Default "slide". */
  effect?: EffectName | Hidden;
  /** How much of an element must show first, from 0 to 1. Default 0.3. */
  amount?: number;
};

/** Hides elements now and animates each one in when it scrolls into view. Returns a function that undoes it. */
export function reveal(target: Target, { effect = "slide", amount = 0.3, ...options }: RevealOptions = {}): () => void {
  const hidden = toHidden(effect);
  const all = presence(findElements(target), hidden, options);
  all.prepare();
  const shown: Presence[] = [];
  const stop = watch(target, amount, (elements) => {
    const group = presence(elements, hidden, options);
    shown.push(group);
    void group.show();
  });
  return () => {
    stop();
    for (const group of [...shown, all]) group.cancel();
  };
}
