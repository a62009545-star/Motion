export type Draft = { code: string; html: string };

async function pipe(bytes: Uint8Array<ArrayBuffer>, through: CompressionStream | DecompressionStream) {
  const stream = new Blob([bytes]).stream().pipeThrough(through);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Packs a draft into text that is safe in a link. */
export async function pack(draft: Draft): Promise<string> {
  const bytes = await pipe(new TextEncoder().encode(JSON.stringify(draft)), new CompressionStream("deflate-raw"));
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Throws if the text isn't a draft. */
export async function unpack(packed: string): Promise<Draft> {
  const text = atob(packed.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = await pipe(Uint8Array.from(text, (c) => c.charCodeAt(0)), new DecompressionStream("deflate-raw"));
  const draft: unknown = JSON.parse(new TextDecoder().decode(bytes));
  const { code, html } = draft as Draft;
  if (typeof code !== "string" || typeof html !== "string") throw new TypeError("This link doesn't hold a draft.");
  return { code, html };
}
