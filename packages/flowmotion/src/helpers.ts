import { animate, type Animation, type Options, type PlayOptions, type Props } from "./animation.ts";
import type { SpringOptions } from "./spring.ts";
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

const quick: Options = { spring: { stiffness: 420, damping: 28 } satisfies SpringOptions };

/** Animates while `on` holds and goes back after. Returns a function that removes it. */
function whileActive(target: Target, props: Props, options: Options, on: readonly string[], off: readonly string[]) {
  const undo = findElements(target).map((element: MotionElement) => {
    const rest: Props = {};
    for (const name in props) {
      const css = getComputedStyle(element);
      rest[name] = name === "scale" ? 1 : ["x", "y", "rotate", "blur"].includes(name) ? 0 : css.getPropertyValue(name.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`));
    }
    let running: Animation | undefined;
    const start = ({ type }: Event) => {
      // A mouse click also gives focus, and that shouldn't hold the effect on.
      if (type === "focus" && !element.matches(":focus-visible")) return;
      running = animate(element, props, options);
    };
    const stop = () => running && (running = animate(element, rest, options));
    for (const type of on) element.addEventListener(type, start);
    for (const type of off) element.addEventListener(type, stop);
    return () => {
      for (const type of on) element.removeEventListener(type, start);
      for (const type of off) element.removeEventListener(type, stop);
      running?.cancel();
    };
  });
  return () => undo.forEach((step) => step());
}

/** Animates while the pointer is over an element, or while it has keyboard focus. */
export const hover = (target: Target, props: Props, options: Options = quick): (() => void) =>
  whileActive(target, props, options, ["pointerenter", "focus"], ["pointerleave", "blur"]);

/** Calls you once for each element, when it scrolls into view. Returns a function that stops it. */
export function inView(target: Target, enter: (element: Element) => void, { amount = 0.3 } = {}): () => void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        enter(target);
      }
    },
    { threshold: amount },
  );
  for (const element of findElements(target)) observer.observe(element);
  return () => observer.disconnect();
}
