// @vitest-environment happy-dom
import { beforeEach, expect, it, vi } from "vitest";
import { accordion, dropdown, modal, tabs, toast } from "../src/ui.ts";
import { settle, withClock } from "./helpers.ts";

withClock();
beforeEach(() => {
  document.body.innerHTML = "";
});
const add = <T extends HTMLElement>(html: string): T => {
  document.body.insertAdjacentHTML("beforeend", html);
  return document.body.lastElementChild as T;
};
const key = (target: Element, name: string) =>
  target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));

it("modal: leaves before it closes, and can be reopened on the way out", async () => {
  const dialog = add<HTMLDialogElement>("<dialog><p>Hi</p></dialog>");
  const onClose = vi.fn();
  const control = modal(dialog, { onClose });
  control.open();
  await settle();
  expect([dialog.open, dialog.style.opacity]).toEqual([true, "1"]);
  void control.close();
  await settle(50);
  control.open();
  await settle();
  expect([dialog.open, dialog.style.opacity, onClose.mock.calls.length]).toEqual([true, "1", 0]);
  dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
  expect(dialog.open).toBe(true);
  await settle();
  expect([dialog.open, onClose.mock.calls.length]).toEqual([false, 1]);
});

it("dropdown: keyboard, letters and focus", async () => {
  const root = add(`<div><button>Menu</button><div><button>Copy</button><button disabled>Move</button><button>Delete</button></div></div>`);
  const [button, menu] = [root.children[0] as HTMLElement, root.children[1] as HTMLElement];
  const control = dropdown(button, menu);
  const focused = () => document.activeElement?.textContent;
  expect(menu.hidden).toBe(true);
  key(button, "ArrowUp");
  expect([menu.hidden, focused(), button.getAttribute("aria-expanded")]).toEqual([false, "Delete", "true"]);
  key(document.activeElement!, "ArrowDown");
  expect(focused()).toBe("Copy");
  key(document.activeElement!, "d");
  expect(focused()).toBe("Delete");
  key(document.activeElement!, "Escape");
  expect(focused()).toBe("Menu");
  await settle();
  expect(menu.hidden).toBe(true);
  button.click();
  document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
  await settle();
  expect(menu.hidden).toBe(true);
  control.destroy();
});

it("tabs: arrows move and show the right panel", () => {
  const root = add(`<div><div role="tablist"><button role="tab">A</button><button role="tab">B</button></div>
    <p role="tabpanel">a</p><p role="tabpanel">b</p></div>`);
  const onChange = vi.fn();
  tabs(root, { onChange });
  const [a, b] = root.querySelectorAll<HTMLElement>('[role="tab"]');
  key(a!, "ArrowLeft");
  expect(document.activeElement).toBe(b);
  expect([...root.querySelectorAll<HTMLElement>("p")].map((panel) => panel.hidden)).toEqual([true, false]);
  expect(b!.getAttribute("aria-selected")).toBe("true");
  expect(onChange).toHaveBeenCalledWith(1);
  expect(() => tabs(add("<div></div>"))).toThrow("one panel for each tab");
});

it("accordion: one at a time, and quick clicks end in the last state", async () => {
  const root = add(`<div><details><summary>A</summary><p>a</p></details><details><summary>B</summary><p>b</p></details></div>`);
  accordion(root, { single: true });
  const [a, b] = root.querySelectorAll("details");
  const click = (item: Element) => item.querySelector("summary")!.click();
  click(a!);
  await settle();
  expect([a!.open, b!.open]).toEqual([true, false]);
  click(b!);
  await settle();
  expect([a!.open, b!.open]).toEqual([false, true]);
  click(b!);
  click(b!);
  await settle();
  expect(b!.open).toBe(true);
  expect(b!.querySelector("p")!.style.height).toBe("");
});

it("toast: shows, runs its action and leaves", async () => {
  const onClick = vi.fn();
  toast("Deleted", { action: { label: "Undo", onClick }, duration: Infinity });
  const region = document.querySelector("[data-toasts]")!;
  expect(region.getAttribute("role")).toBe("status");
  expect(region.querySelector("p")!.textContent).toBe("Deleted");
  region.querySelector("button")!.click();
  expect(onClick).toHaveBeenCalledOnce();
  await settle();
  expect(region.children.length).toBe(0);
});
