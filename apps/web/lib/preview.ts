const json = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

/** Runs inside the preview: imports the reader's code and reports what goes wrong. */
const boot = `
const report = (error) => parent.postMessage({ from: "flowmotion-preview", error: error ? String(error.message ?? error) : null }, "*");
addEventListener("error", (event) => report(event.error ?? event.message));
addEventListener("unhandledrejection", (event) => report(event.reason));
try {
  await import("data:text/javascript;charset=utf-8," + encodeURIComponent(source));
  report(null);
} catch (error) {
  report(error);
}
`;

const styles = `
:root { --box: #17130f; --box-ink: #fff; --tape: #fff; --tape-ink: #17130f; }
*, ::before, ::after { box-sizing: border-box; }
body { min-height: 100vh; margin: 0; padding: 2rem 1.25rem; background: #c6cacc; color: #17130f; font: 1rem/1.5 Arial, sans-serif; }
:focus-visible { outline: 3px solid #17130f; outline-offset: 3px; }
`;

/** The whole preview page. It goes in a sandboxed frame, which can't reach this site or its storage. */
export function previewPage({ js, html, css, engine }: { js: string; html: string; css: string; engine: string }): string {
  const url = `data:text/javascript;charset=utf-8,${encodeURIComponent(engine)}`;
  const imports = { flowmotion: url, "flowmotion/ui": url };
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Preview</title><style>${css}${styles}</style>
<script type="importmap">${json({ imports })}</script>
<body>${html}
<script type="module">const source = ${json(js)};${boot}</script></body></html>`;
}
