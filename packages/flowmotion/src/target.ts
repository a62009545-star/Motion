export type MotionElement = HTMLElement | SVGElement;
/** A CSS selector, one element or several. `null` is allowed, so a React ref can be passed as it is. */
export type Target = string | Element | Iterable<Element> | null | undefined;

export function findElements(target: Target): MotionElement[] {
  if (!target) return [];
  if (typeof target === "string") return [...document.querySelectorAll<MotionElement>(target)];
  if (Symbol.iterator in target) return [...target] as MotionElement[];
  return [target as MotionElement];
}
