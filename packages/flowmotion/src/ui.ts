import { animate, type Animation } from "./animation.ts";
import { effects, presence } from "./presence.ts";

/*
 * Behaviour, keyboard support and motion for common parts. You write the HTML.
 * Each one returns what you need to control it, with `destroy` to undo it.
 */

const pop = { spring: { stiffness: 420, damping: 32 } };
let nextId = 0;
const idOf = (element: Element): string => (element.id ||= `flowmotion-${++nextId}`);

/** Collects listeners so they can all be removed at once. */
function listeners() {
  const stop = new AbortController();
  return {
    on<T extends Event>(target: EventTarget, type: string, listener: (event: T) => void) {
      target.addEventListener(type, listener as EventListener, { signal: stop.signal });
    },
    stop: () => stop.abort(),
  };
}

export type Modal = { open(): void; close(): Promise<void>; destroy(): void };

/** A `<dialog>` that animates. The browser keeps focus inside it and returns it afterwards. */
export function modal(dialog: HTMLDialogElement, { onClose }: { onClose?: () => void } = {}): Modal {
  const { on, stop } = listeners();
  const box = presence(dialog, { opacity: 0, scale: 0.94, y: 24 }, pop);
  let shade: Animation | undefined;
  let closing = false;

  async function close() {
    if (!dialog.open || closing) return;
    closing = true;
    shade = animate(dialog, { "--shade": 0 }, { duration: 200 });
    const left = await box.hide();
    if (!left) return;
    dialog.close();
  }
  // Also runs when a `<form method="dialog">` closes it.
  on(dialog, "close", () => {
    closing = false;
    onClose?.();
  });
  // Escape would close it at once, so leave the animated way instead.
  on(dialog, "cancel", (event) => {
    event.preventDefault();
    void close();
  });
  // A press on the dialog itself, not its content, is a press on the backdrop.
  on<MouseEvent>(dialog, "click", (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    // Pressing Enter on something can report 0, 0, which isn't a place on the screen.
    if (event.detail > 0 && (x < left || x > right || y < top || y > bottom)) void close();
  });

  return {
    open() {
      const wasClosing = closing;
      closing = false;
      if (dialog.open && !wasClosing) return;
      if (!dialog.open) dialog.showModal();
      shade = animate(dialog, { "--shade": wasClosing ? 1 : [0, 1] }, { duration: 250 });
      void box.show();
    },
    close,
    destroy() {
      stop();
      box.cancel();
      shade?.cancel();
      if (dialog.open) dialog.close();
    },
  };
}

export type Dropdown = { open(): void; close(): void; destroy(): void };

/** A button that opens a menu of buttons or links. */
export function dropdown(button: HTMLElement, menu: HTMLElement): Dropdown {
  const { on, stop } = listeners();
  const box = presence(menu, { opacity: 0, y: -8, scale: 0.96 }, pop);
  let isOpen = false;
  let typed = "";
  let typedAt = 0;
  const items = () => [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)')];

  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-labelledby", idOf(button));
  for (const item of menu.querySelectorAll<HTMLElement>("button, a")) {
    item.setAttribute("role", "menuitem");
    item.tabIndex = -1;
  }
  button.setAttribute("aria-haspopup", "menu");
  button.setAttribute("aria-controls", idOf(menu));
  button.setAttribute("aria-expanded", "false");
  menu.hidden = true;

  function open(focus: "first" | "last" = "first") {
    if (!isOpen) {
      isOpen = true;
      menu.hidden = false;
      button.setAttribute("aria-expanded", "true");
      void box.show();
    }
    items().at(focus === "first" ? 0 : -1)?.focus();
  }
  function close(returnFocus = true) {
    if (!isOpen) return;
    isOpen = false;
    button.setAttribute("aria-expanded", "false");
    if (returnFocus) button.focus();
    void box.hide(undefined, { duration: 120 }).then((left) => left && (menu.hidden = true));
  }

  on(button, "click", () => (isOpen ? close() : open()));
  on<KeyboardEvent>(button, "keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    open(event.key === "ArrowDown" ? "first" : "last");
  });
  on(menu, "click", (event) => {
    if ((event.target as Element).closest('[role="menuitem"]')) close();
  });
  on<KeyboardEvent>(menu, "keydown", (event) => {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    const moves: Record<string, number> = { ArrowDown: index + 1, ArrowUp: index - 1 + list.length, Home: 0, End: list.length - 1 };
    const to = moves[event.key];
    if (to !== undefined) {
      event.preventDefault();
      list[to % list.length]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === "Tab") close();
    else if (event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) {
      typed = event.timeStamp - typedAt > 600 ? event.key : typed + event.key;
      typedAt = event.timeStamp;
      list.find((item) => item.textContent.trim().toLowerCase().startsWith(typed.toLowerCase()))?.focus();
    }
  });
  on(document, "pointerdown", (event) => {
    const target = event.target as Node;
    if (!menu.contains(target) && !button.contains(target)) close(false);
  });

  return {
    open: () => open(),
    close: () => close(),
    destroy() {
      stop();
      box.cancel();
      isOpen = false;
      menu.hidden = true;
      button.setAttribute("aria-expanded", "false");
    },
  };
}

export type Tabs = { select(index: number): void; destroy(): void };

/** Buttons with `role="tab"` and, in the same order, panels with `role="tabpanel"`. */
export function tabs(root: HTMLElement, { onChange }: { onChange?: (index: number) => void } = {}): Tabs {
  const { on, stop } = listeners();
  const list = root.querySelector<HTMLElement>('[role="tablist"]');
  const buttons = [...root.querySelectorAll<HTMLElement>('[role="tab"]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
  if (!list || buttons.length === 0 || buttons.length !== panels.length) {
    throw new Error(`tabs needs a tablist and one panel for each tab, but found ${buttons.length} tabs and ${panels.length} panels.`);
  }
  const line = document.createElement("span");
  line.dataset.tabLine = "";
  line.setAttribute("aria-hidden", "true");
  list.append(line);
  let current = Math.max(0, buttons.findIndex((button) => button.getAttribute("aria-selected") === "true"));
  let moving: Animation | undefined;

  function mark() {
    buttons.forEach((button, i) => {
      const panel = panels[i]!;
      button.setAttribute("aria-selected", String(i === current));
      button.setAttribute("aria-controls", idOf(panel));
      button.tabIndex = i === current ? 0 : -1;
      panel.setAttribute("aria-labelledby", idOf(button));
      panel.hidden = i !== current;
    });
  }
  const place = () => ({ x: buttons[current]!.offsetLeft, width: `${buttons[current]!.offsetWidth}px` });
  function snap() {
    moving?.cancel();
    const { x, width } = place();
    line.style.translate = `${x}px`;
    line.style.width = width;
  }

  function select(index: number) {
    if (index === current || !buttons[index]) return;
    const side = index > current ? 1 : -1;
    current = index;
    mark();
    moving = animate(line, place(), { spring: { stiffness: 380, damping: 34 } });
    animate(panels[index], { opacity: [0, 1], x: [side * 24, 0] }, { duration: 300 });
    onChange?.(index);
  }

  buttons.forEach((button, i) => on(button, "click", () => select(i)));
  on<KeyboardEvent>(list, "keydown", (event) => {
    const moves: Record<string, number> = {
      ArrowRight: (current + 1) % buttons.length,
      ArrowLeft: (current - 1 + buttons.length) % buttons.length,
      Home: 0,
      End: buttons.length - 1,
    };
    const to = moves[event.key];
    if (to === undefined) return;
    event.preventDefault();
    select(to);
    buttons[to]!.focus();
  });
  mark();
  snap();
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => !moving?.playing && snap()) : undefined;
  observer?.observe(list);

  return {
    select,
    destroy() {
      stop();
      observer?.disconnect();
      moving?.cancel();
      line.remove();
    },
  };
}

export type Accordion = { destroy(): void };

/** `<details>` elements that open and close smoothly. Without JavaScript they still work. */
export function accordion(root: HTMLElement, { single = false } = {}): Accordion {
  const { on, stop } = listeners();
  const items = [...root.querySelectorAll<HTMLDetailsElement>("details")];
  const running = new Map<HTMLDetailsElement, Animation>();
  const opening = new Set(items.filter((item) => item.open));

  async function toggle(item: HTMLDetailsElement, open: boolean) {
    const body = item.querySelector<HTMLElement>(":scope > :not(summary)");
    if (!body) return void (item.open = open);
    const from = item.open ? body.offsetHeight : 0;
    if (open) opening.add(item);
    else opening.delete(item);
    item.open = true;
    item.dataset.state = open ? "open" : "closed";
    body.style.height = "auto";
    const to = open ? body.offsetHeight : 0;
    body.style.overflow = "clip";
    const move = animate(body, { height: [`${from}px`, `${to}px`], opacity: open ? 1 : 0 }, { duration: 280 });
    running.set(item, move);
    await move.finished;
    if (running.get(item) !== move) return;
    running.delete(item);
    item.open = open;
    body.style.removeProperty("height");
    body.style.removeProperty("overflow");
  }

  for (const item of items) {
    const summary = item.querySelector("summary");
    if (!summary) continue;
    item.dataset.state = item.open ? "open" : "closed";
    const body = item.querySelector<HTMLElement>(":scope > :not(summary)");
    if (!item.open && body) body.style.opacity = "0";
    on(summary, "click", (event) => {
      event.preventDefault();
      const open = !opening.has(item);
      if (open && single) for (const other of opening) void toggle(other, false);
      void toggle(item, open);
    });
  }
  return {
    destroy() {
      stop();
      for (const move of running.values()) move.cancel();
      running.clear();
      for (const item of items) {
        const body = item.querySelector<HTMLElement>(":scope > :not(summary)");
        item.open = opening.has(item);
        for (const name of ["height", "overflow", "opacity"]) body?.style.removeProperty(name);
      }
    },
  };
}

export type ToastOptions = {
  /** Milliseconds before it leaves. `Infinity` keeps it. Default 5000. */
  duration?: number;
  /** A button inside the message, such as Undo. */
  action?: { label: string; onClick: () => void };
};
export type Toast = { close(): Promise<void> };

/** Shows a short message in the corner. Screen readers announce it. */
export function toast(message: string, { duration = 5000, action }: ToastOptions = {}): Toast {
  let region = document.querySelector<HTMLElement>("[data-toasts]");
  if (!region) {
    region = document.createElement("div");
    region.dataset.toasts = "";
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    region.popover = "manual";
    document.body.append(region);
  }
  // The top layer keeps messages above an open modal.
  if (region.isConnected && typeof region.showPopover === "function") {
    if (region.matches(":popover-open")) region.hidePopover();
    region.showPopover();
  }

  const box = document.createElement("div");
  box.dataset.toast = "";
  const text = document.createElement("p");
  text.textContent = message;
  box.append(text);
  const addButton = (label: string, onClick: () => void) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", onClick);
    box.append(button);
  };
  if (action) addButton(action.label, () => (action.onClick(), void close()));
  addButton("Close", () => void close());

  shift(region, () => region.append(box));
  const motion = presence(box, effects.slide, pop);
  void motion.show();

  let timer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;
  const wait = () => {
    clearTimeout(timer);
    if (Number.isFinite(duration)) timer = setTimeout(() => void close(), duration);
  };
  const hold = () => clearTimeout(timer);
  // Give people time to read and use it.
  for (const type of ["pointerenter", "focusin"]) box.addEventListener(type, hold);
  for (const type of ["pointerleave", "focusout"]) box.addEventListener(type, () => !closed && wait());
  wait();

  async function close() {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    await motion.hide({ opacity: 0, x: 40 });
    const parent = box.parentElement;
    if (parent) shift(parent, () => box.remove());
  }
  return { close };
}

/** Changes a list, then slides what was already there from its old place to its new one. */
function shift(region: HTMLElement, change: () => void) {
  const before = new Map([...region.children].map((child) => [child, child.getBoundingClientRect().top]));
  change();
  for (const [child, top] of before) {
    const distance = child.isConnected ? top - child.getBoundingClientRect().top : 0;
    if (distance) animate(child, { y: [distance, 0] }, pop);
  }
}
