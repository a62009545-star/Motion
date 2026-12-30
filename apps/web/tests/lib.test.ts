import { describe, expect, it } from "vitest";
import { searchEntries } from "@/lib/docs";
import { exampleCode } from "@/lib/example-files";
import { exampleIds } from "@/lib/examples";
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
    ["seek", "/docs/api#animation"],
    ["stagger", "/docs/api#stagger"],
    ["reduced motion", "/docs/animate#reduced-motion"],
    ["server rendering", "/docs/react#server-rendering"],
  ])("finds %s", (query, href) => {
    expect(search(entries, query).map((entry) => entry.href)).toContain(href);
  });
  it("finds nothing for nonsense", () => expect(search(entries, "xyzzy")).toEqual([]));
});

it("shows an example's code without the parts only this site needs", () => {
  expect(exampleCode("list")).toBe(
    'import { slideIn, stagger } from "flowmotion";\n\nslideIn(".inbox li", { from: "left", delay: stagger(80) });',
  );
  for (const id of exampleIds) expect(exampleCode(id)).not.toMatch(/export default|^return|\/\/ site/m);
});
