// @vitest-environment happy-dom
import { act, type ReactNode, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { slideIn, timeline } from "../src/index.ts";
import { Accordion, Animate, Dropdown, Modal, Tabs, useMotion } from "../src/react.tsx";
import { settle, withClock } from "./helpers.ts";

withClock();
let root: Root;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  document.body.innerHTML = "<main></main>";
  root = createRoot(document.querySelector("main")!);
});
afterEach(() => act(() => root.unmount()));
const render = (node: ReactNode) => act(() => root.render(<StrictMode>{node}</StrictMode>));
const wait = (ms?: number) => act(() => settle(ms));
const find = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

it("Animate: appears, leaves and is removed", async () => {
  render(<Animate className="a" enter="slide">Hi</Animate>);
  expect(find(".a").style.opacity).toBe("0");
  await wait();
  expect(find(".a").style.opacity).toBe("1");
  render(<Animate className="a" enter="slide" exit={{ x: 50 }} show={false}>Hi</Animate>);
  expect(find(".a").inert).toBe(true);
  await wait(100);
  expect(find(".a").style.translate).not.toBe("0px 0px");
  await wait();
  expect(find(".a")).toBeNull();
});

it("Animate: comes back if shown again on the way out", async () => {
  const at = (show: boolean) => render(<Animate className="a" show={show}>Hi</Animate>);
  at(true);
  await wait();
  at(false);
  await wait(60);
  const element = find(".a");
  at(true);
  await wait();
  expect(find(".a")).toBe(element);
  expect([element.style.opacity, element.inert]).toEqual(["1", false]);
  at(false);
  await wait();
  at(true);
  await wait();
  expect(find(".a").style.opacity).toBe("1");
});

it("Animate: moves children one after another", async () => {
  render(<Animate as="ul" each={100} options={{ duration: 100 }}><li>1</li><li>2</li></Animate>);
  await wait(100);
  const [first, second] = document.querySelectorAll<HTMLElement>("li");
  expect([first!.style.opacity, second!.style.opacity]).toEqual(["1", "0"]);
});

it("useMotion: runs, and cleans up", async () => {
  function Box({ text }: { text: string }) {
    const ref = useMotion<HTMLParagraphElement>((element) => [slideIn(element), timeline().add(element, { rotate: [0, 9] })], [text]);
    return <p ref={ref}>{text}</p>;
  }
  render(<Box text="a" />);
  // A timeline starts just after the code that makes it.
  await wait(0);
  await wait();
  const element = find("p");
  expect([element.style.opacity, element.style.rotate]).toEqual(["1", "9deg"]);
  render(<Box text="b" />);
  act(() => root.unmount());
  expect(element.style.opacity).toBe("");
  root = createRoot(find("main"));
});

it("parts: work and render on the server", async () => {
  const onClose = vi.fn();
  const onSelect = vi.fn();
  const items = [{ label: "One", content: "First" }, { label: "Two", content: "Second" }];
  const page = (open: boolean) => (
    <>
      <Modal open={open} onClose={onClose} title="Hello">Body</Modal>
      <Dropdown label="Menu" items={[{ label: "Copy", onSelect }]} />
      <Tabs label="Pages" items={items} />
      <Accordion items={items} />
    </>
  );
  expect(renderToString(page(false))).toContain("Second");
  render(page(true));
  await wait();
  expect(find<HTMLDialogElement>("dialog").open).toBe(true);
  expect(onClose).not.toHaveBeenCalled();
  act(() => find("dialog button").click());
  await wait();
  expect([find<HTMLDialogElement>("dialog").open, onClose.mock.calls.length]).toEqual([false, 1]);
  act(() => find(".fm-dropdown button").click());
  act(() => find('[role="menuitem"]').click());
  expect(onSelect).toHaveBeenCalledOnce();
  act(() => document.querySelectorAll<HTMLElement>('[role="tab"]')[1]!.click());
  expect(document.querySelectorAll<HTMLElement>('[role="tabpanel"]')[1]!.hidden).toBe(false);
});
