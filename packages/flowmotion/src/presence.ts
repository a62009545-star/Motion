import { animate, type Animation, type Options, type Props } from "./animation.ts";
import type { Target } from "./target.ts";

/** Where elements start when they appear, and go when they leave. */
export const effects = {
  fade: { opacity: 0 },
  slide: { opacity: 0, y: 32 },
  pop: { opacity: 0, scale: 0.85 },
  blur: { opacity: 0, blur: 14 },
} satisfies Record<string, Props>;
export type EffectName = keyof typeof effects;

type NumberName = "x" | "y" | "scale" | "rotate" | "blur" | "opacity";
/** The number values an element can appear from or leave to. */
export type Hidden = { [K in NumberName]?: number };

export const toHidden = (value: EffectName | Hidden): Hidden => (typeof value === "string" ? effects[value] : value);

export const atRest = (name: string): number => (name === "opacity" || name === "scale" ? 1 : 0);

export type Presence = {
  /** Animates in. Continues from where it is if it was on its way out. */
  show(options?: Options): Promise<void>;
  /** Animates out. Gives `false` if something else happened before it finished. */
  hide(hidden?: Hidden, options?: Options): Promise<boolean>;
  /** Draws the hidden state and waits there. */
  prepare(): void;
  cancel(): void;
};

/** Appearing and leaving, safe to interrupt either way. */
export function presence(target: Target, hidden: Hidden, options: Options = {}): Presence {
  const shown = Object.fromEntries(Object.keys(hidden).map((name) => [name, atRest(name)]));
  const pairs = Object.fromEntries(Object.entries(hidden).map(([name, value]) => [name, [value, atRest(name)]]));
  let current: Animation | undefined;
  let leaving = false;
  return {
    show(extra) {
      const interrupts = leaving && current?.playing;
      leaving = false;
      current = animate(target, interrupts ? shown : pairs, { duration: 350, ...options, ...extra });
      return current.finished;
    },
    async hide(to = hidden, extra) {
      leaving = true;
      const mine = animate(target, to, { duration: 200, ...extra });
      current = mine;
      await mine.finished;
      return current === mine;
    },
    prepare() {
      current = animate(target, pairs, { autoplay: false });
    },
    cancel() {
      const last = current;
      current = undefined;
      last?.cancel();
    },
  };
}
