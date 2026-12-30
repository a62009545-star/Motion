"use client";

import {
  type ComponentProps, type DependencyList, type ReactNode, type RefObject, useEffect, useId, useLayoutEffect,
  useRef, useState,
} from "react";
import { type Animation, type Options, type Props } from "./animation.ts";
import { hover as addHover, inView, press as addPress, stagger } from "./helpers.ts";
import { type EffectName, type Hidden, type Presence, presence, toHidden } from "./presence.ts";
import * as ui from "./ui.ts";

// Starts before the browser paints, so nothing flashes. The server has no layout to wait for.
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Cleanup = Animation | (() => void) | void;

/**
 * Runs your animations on an element once it is on the page, and cleans up after.
 * Return an animation, a function, or a list of them. Runs again when `deps` change.
 */
export function useMotion<T extends Element>(
  run: (element: T) => Cleanup | Cleanup[],
  deps: DependencyList = [],
): RefObject<T | null> {
  const ref = useRef<T>(null);
  useBeforePaint(() => {
    if (!ref.current) return;
    const made = [run(ref.current)].flat() as Cleanup[];
    return () => {
      for (const item of made) {
        if (typeof item === "function") item();
        else item?.cancel();
      }
    };
    // The caller lists what `run` uses, as with useEffect.
  }, deps);
  return ref;
}

type Tag = "div" | "span" | "section" | "article" | "ul" | "ol" | "li" | "p" | "h1" | "h2" | "h3" | "button" | "a" | "nav";

export type AnimateProps<T extends Tag = "div"> = Omit<ComponentProps<T>, "ref"> & {
  /** The element to make. Default "div". */
  as?: T;
  /** An effect, or the values to start from, such as `{ x: -40, opacity: 0 }`. Default "fade". */
  enter?: EffectName | Hidden;
  /** Where to go when `show` turns false. Default: the same as `enter`. */
  exit?: EffectName | Hidden;
  /** Set to false to animate out and then remove it. Default true. */
  show?: boolean;
  /** "view" waits until it's scrolled into view. Default "mount". */
  when?: "mount" | "view";
  /** Animates the children one after another, this many milliseconds apart, instead of the element. */
  each?: number;
  /** Values to hold while the pointer is over it or it has keyboard focus. */
  hover?: Props;
  /** Values to hold while it's pressed. */
  press?: Props;
  /** Speed, delay, easing or spring for `enter`. */
  options?: Options;
};

/** An element that animates when it appears, leaves, or is hovered or pressed. */
export function Animate<T extends Tag = "div">(props: AnimateProps<T>): ReactNode {
  const {
    as = "div", enter = "fade", exit = enter, show = true, when = "mount", each, hover, press, options, ...rest
  } = props as AnimateProps;
  const ref = useRef<HTMLElement>(null);
  const motion = useRef<Presence>(undefined);
  const waiting = useRef<() => void>(undefined);
  const [present, setPresent] = useState(show);
  if (show && !present) setPresent(true);

  const latest = useRef({ enter, exit, each, options });
  useBeforePaint(() => {
    latest.current = { enter, exit, each, options };
  });

  useBeforePaint(() => {
    const element = ref.current;
    if (!present || !element) return;
    const { enter, exit, each, options = {} } = latest.current;
    element.inert = !show;
    if (show) {
      const target = each === undefined ? element : [...element.children];
      const delay = each === undefined ? {} : { delay: stagger(each) };
      const current = (motion.current ??= presence(target, toHidden(enter), { ...options, ...delay }));
      if (when === "mount") return void current.show();
      current.prepare();
      waiting.current = inView(element, () => void current.show(), { amount: 0.2 });
      return;
    }
    waiting.current?.();
    void motion.current?.hide(toHidden(exit)).then((left) => {
      if (!left) return;
      motion.current = undefined;
      setPresent(false);
    });
  }, [show, present, when]);

  useBeforePaint(
    () => () => {
      waiting.current?.();
      motion.current?.cancel();
      motion.current = undefined;
    },
    [],
  );

  const hoverKey = hover && JSON.stringify(hover);
  const pressKey = press && JSON.stringify(press);
  useEffect(() => {
    if (!present) return;
    const stops: (() => void)[] = [];
    if (hoverKey) stops.push(addHover(ref.current, JSON.parse(hoverKey) as Props));
    if (pressKey) stops.push(addPress(ref.current, JSON.parse(pressKey) as Props));
    return () => stops.forEach((stop) => stop());
  }, [present, hoverKey, pressKey]);

  const Tag = as as "div";
  return present ? <Tag {...rest} ref={ref as RefObject<HTMLDivElement | null>} /> : null;
}

export type ModalProps = Omit<ComponentProps<"dialog">, "open" | "onClose" | "title"> & {
  open: boolean;
  /** Called once it has closed, by you or by the visitor. Set `open` to false here. */
  onClose: () => void;
  title: ReactNode;
  /** The text of the close button. Default "Close". */
  closeLabel?: string;
};

export function Modal({ open, onClose, title, closeLabel = "Close", className = "fm-modal", children, ...props }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const control = useRef<ui.Modal>(undefined);
  const latest = useRef(onClose);
  const titleId = useId();
  useEffect(() => {
    latest.current = onClose;
  });
  useEffect(() => {
    control.current = ui.modal(ref.current!, { onClose: () => latest.current() });
    return () => control.current?.destroy();
  }, []);
  useEffect(() => {
    if (open) control.current?.open();
    else void control.current?.close();
  }, [open]);
  return (
    <dialog {...props} ref={ref} className={className} aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
      <button type="button" onClick={() => void control.current?.close()}>{closeLabel}</button>
    </dialog>
  );
}

export type DropdownProps = {
  label: ReactNode;
  items: readonly { label: ReactNode; onSelect: () => void; disabled?: boolean }[];
  className?: string;
};

export function Dropdown({ label, items, className = "fm-dropdown" }: DropdownProps) {
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const control = ui.dropdown(button.current!, menu.current!);
    return () => control.destroy();
  }, [items.length]);
  return (
    <div className={className}>
      <button ref={button} type="button">{label}</button>
      <div ref={menu} hidden>
        {items.map((item, i) => (
          <button key={i} type="button" disabled={item.disabled} onClick={item.onSelect}>{item.label}</button>
        ))}
      </div>
    </div>
  );
}

export type TabsProps = {
  /** What the group of tabs is for, said by screen readers. */
  label: string;
  items: readonly { label: ReactNode; content: ReactNode }[];
  onChange?: (index: number) => void;
  className?: string;
};

export function Tabs({ label, items, onChange, className = "fm-tabs" }: TabsProps) {
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  const ref = useMotion<HTMLDivElement>((root) => {
    const control = ui.tabs(root, { onChange: (index) => latest.current?.(index) });
    return () => control.destroy();
  }, [items.length]);
  return (
    <div ref={ref} className={className}>
      <div role="tablist" aria-label={label}>
        {items.map((item, i) => <button key={i} type="button" role="tab">{item.label}</button>)}
      </div>
      {items.map((item, i) => <div key={i} role="tabpanel" hidden={i > 0}>{item.content}</div>)}
    </div>
  );
}

export type AccordionProps = {
  items: readonly { label: ReactNode; content: ReactNode }[];
  /** Closes the others when one opens. Default false. */
  single?: boolean;
  className?: string;
};

export function Accordion({ items, single = false, className = "fm-accordion" }: AccordionProps) {
  const ref = useMotion<HTMLDivElement>((root) => {
    const control = ui.accordion(root, { single });
    return () => control.destroy();
  }, [items.length, single]);
  return (
    <div ref={ref} className={className}>
      {items.map((item, i) => (
        <details key={i}>
          <summary>{item.label}</summary>
          <div>{item.content}</div>
        </details>
      ))}
    </div>
  );
}

export { toast } from "./ui.ts";
