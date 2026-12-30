import { describe, expect, it } from "vitest";
import { demoIds, defaults, getDemo } from "@/lib/demos";
import { searchEntries } from "@/lib/docs";
import { demoHtml } from "@/lib/example-files";
import { fillFrame } from "@/lib/first-frame";
import { search } from "@/lib/search";
import { pack, unpack } from "@/lib/share";

describe("share links", () => {
  it("bring back the same draft", async () => {
    const draft = { code: 'const a = "é → 🚀";\n'.repeat(50), html: "<p>&amp;</p>" };
    const packed = await pack(draft);
    expect(packed).toMatch(/^[\w-]+$/);
    expect(packed.length).toBeLessThan(300);
    expect(await unpack(packed)).toEqual(draft);
  });

  it("reject anything else", async () => {
    await expect(unpack("nonsense")).rejects.toThrow();
    await expect(unpack(await pack([] as never))).rejects.toThrow(/draft/);
  });
});

describe("docs search", () => {
  const entries = searchEntries();
  it.each([
    ["seek", "/docs/api#player"],
    ["stagger", "/docs/api#stagger"],
    ["late events", "/docs/concepts#late-events"],
    ["server rendering", "/docs/react#server-rendering"],
  ])("finds %s", (query, href) => {
    expect(search(entries, query).map((entry) => entry.href)).toContain(href);
  });
  it("finds nothing for nonsense", () => expect(search(entries, "xyzzy")).toEqual([]));
});

it.each(demoIds)("the %s demo has markup for its nodes, filled in from its first frame", (id) => {
  const demo = getDemo(id);
  const { frame } = demo.create(defaults(demo.controls)).player;
  const html = fillFrame(demoHtml(id), frame);
  expect(html.match(/data-state=/g)).toHaveLength(Object.keys(frame.nodes).length);
});
