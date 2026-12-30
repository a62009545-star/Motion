const json = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

/** Runs inside the preview. Imports the reader's code, then adds a timeline for the player it exports. */
const boot = `
const report = (error) => parent.postMessage({ from: "flowmotion-preview", error: error ? String(error.message ?? error) : null }, "*");
addEventListener("error", (event) => report(event.error ?? event.message));
addEventListener("unhandledrejection", (event) => report(event.reason));
try {
  const { player } = await import("data:text/javascript;charset=utf-8," + encodeURIComponent(source));
  report(null);
  if (player?.subscribe) addTimeline(player);
} catch (error) {
  report(error);
}
function addTimeline(player) {
  const bar = document.createElement("div");
  bar.className = "preview-bar";
  bar.innerHTML = '<button></button><input type="range" min="0" step="10" aria-label="Timeline"><output></output>';
  const [button, range, output] = bar.children;
  button.onclick = () => (player.state.status === "playing" ? player.pause() : player.play());
  range.oninput = () => { const time = Number(range.value); player.pause(); player.seek(time); };
  const draw = () => {
    const { time, duration, status } = player.state;
    button.textContent = status === "playing" ? "Pause" : "Play";
    range.max = duration;
    range.value = time;
    output.textContent = Math.round(time).toLocaleString("en") + " ms";
  };
  player.subscribe(draw);
  draw();
  document.body.append(bar);
}
`;

const styles = `
:root { --box: #17130f; --box-ink: #fff; --tape: #fff; --tape-ink: #17130f; --stripe: #e4e4e4; --stage-ink: #17130f; }
*, ::before, ::after { box-sizing: border-box; }
body { display: grid; grid-template-columns: minmax(0, 1fr); align-content: space-between; gap: 2rem; min-height: 100vh; margin: 0; padding: 1.25rem; background: #c6cacc; color: #17130f; font: 1rem/1.5 Arial, sans-serif; }
.preview-bar { display: flex; align-items: center; gap: 1rem; margin: 0 -1.25rem -1.25rem; padding: 0.25rem 1rem; background: #fff; }
.preview-bar button { min-width: 5rem; min-height: 2.75rem; border: 0; background: #17130f; color: #fff; font: 600 1rem Arial, sans-serif; cursor: pointer; }
.preview-bar input { flex: 1; min-width: 0; height: 2.75rem; accent-color: #17130f; }
.preview-bar output { min-width: 4.5rem; white-space: nowrap; text-align: right; font-variant-numeric: tabular-nums; }
:focus-visible { outline: 3px solid #17130f; outline-offset: 3px; }
`;

/** The whole preview page. It goes in a sandboxed frame, which can't reach this site or its storage. */
export function previewPage({ js, html, css, engine }: { js: string; html: string; css: string; engine: string }): string {
  const url = `data:text/javascript;charset=utf-8,${encodeURIComponent(engine)}`;
  const imports = { "@flowmotion/core": url, "@flowmotion/core/dom": url };
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Preview</title><style>${styles}${css}</style>
<script type="importmap">${json({ imports })}</script>
<body>${html}
<script type="module">const source = ${json(js)};${boot}</script></body></html>`;
}
