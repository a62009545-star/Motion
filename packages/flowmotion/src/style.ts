/** Properties that are plain numbers: pixels, degrees or a ratio. */
const parts = {
  x: ["translate", 0],
  y: ["translate", 1],
  scale: ["scale", 0],
  rotate: ["rotate", 0],
  blur: ["filter", 0],
} as const;
export type PartName = keyof typeof parts;
export const isPart = (name: string): name is PartName => name in parts;
/** What people with reduced motion switched on don't want to see. */
export const isMovement = (name: string): boolean => (isPart(name) && name !== "blur") || name === "width" || name === "height";

const number = /-?\d*\.?\d+(?:e[+-]?\d+)?/g;

/** Reads a number from the page, so an animation starts from what is there now. */
export function readPart(element: Element, name: PartName): number {
  const [property, index] = parts[name];
  const text = getComputedStyle(element).getPropertyValue(property);
  const numbers = (text.match(number) ?? []).map(Number);
  return numbers[index] ?? (name === "scale" ? 1 : 0);
}

const drawn = new WeakMap<Element, { x: number; y: number }>();

/**
 * `x` and `y` share a property, so moving one needs the other. Read both before anything
 * is written: switching between reading and writing makes the browser redo its styles each time.
 */
export function rememberPlace(element: Element): void {
  const [x = 0, y = 0] = (getComputedStyle(element).translate.match(number) ?? []).map(Number);
  drawn.set(element, { x, y });
}

/**
 * Uses the separate `translate`, `rotate` and `scale` properties,
 * so a `transform` you set yourself is left alone.
 */
export function writePart(element: HTMLElement | SVGElement, name: PartName, value: number): void {
  const { style } = element;
  if (name === "x" || name === "y") {
    if (!drawn.has(element)) rememberPlace(element);
    const place = drawn.get(element)!;
    place[name] = value;
    style.setProperty("translate", `${place.x}px ${place.y}px`);
  } else if (name === "scale") style.setProperty("scale", String(value));
  else if (name === "rotate") style.setProperty("rotate", `${value}deg`);
  else style.setProperty("filter", value > 0 ? `blur(${value}px)` : "none");
}

export function forgetParts(element: Element): void {
  drawn.delete(element);
}

export const cssName = (name: string): string =>
  name.startsWith("--") ? name : name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

export const inlineName = (name: string): string => (isPart(name) ? parts[name][0] : cssName(name));

const hexColours = new Map<string, string>();

/** What the browser makes of a value, such as `rgb(255, 0, 0)` for `red`. */
export function resolveCss(element: HTMLElement | SVGElement, name: string, value: string | number): string {
  const text = String(value);
  // Already in the browser's own form, so there's nothing to ask.
  if (/^(-?[\d.]+px|rgba?\([\d., ]+\))$/.test(text)) return text;
  const known = hexColours.get(text);
  if (known) return known;
  const property = cssName(name);
  const before = element.style.getPropertyValue(property);
  element.style.setProperty(property, String(value));
  const resolved = getComputedStyle(element).getPropertyValue(property);
  element.style.setProperty(property, before);
  if (/^#[\da-f]+$/i.test(text) && resolved.startsWith("rgb")) hexColours.set(text, resolved);
  return resolved || text;
}

export const readCss = (element: Element, name: string): string =>
  getComputedStyle(element).getPropertyValue(cssName(name));

/** Blends the numbers inside two values of the same shape. Other values switch halfway. */
export function mixCss(from: string, to: string): (progress: number) => string {
  // rgb() and rgba() are the same colour written two ways.
  const alpha = (text: string) => text.replace(/^rgb\(([^,]+),([^,]+),([^,)]+)\)$/, "rgba($1,$2,$3, 1)");
  if (/^rgba?\(/.test(from) && /^rgba?\(/.test(to)) [from, to] = [alpha(from), alpha(to)];
  const start = (from.match(number) ?? []).map(Number);
  const end = (to.match(number) ?? []).map(Number);
  if (from.replace(number, "#") !== to.replace(number, "#") || start.length === 0) {
    return (progress) => (progress < 0.5 ? from : to);
  }
  const colour = to.startsWith("rgba(");
  return (progress) => {
    let i = 0;
    return to.replace(number, () => {
      const value = start[i]! + (end[i]! - start[i]!) * progress;
      const whole = colour && i++ < 3 ? Math.round(Math.min(255, Math.max(0, value))) : value;
      if (!colour) i++;
      return String(whole);
    });
  };
}
