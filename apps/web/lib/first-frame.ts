import type { Frame } from "@flowmotion/core";
import { nodeStyles } from "@flowmotion/core/dom";

/** Writes a frame into an example's markup, so it shows a real moment before the engine runs. */
export function fillFrame(html: string, frame: Frame): string {
  let state = "";
  return html.replace(/data-flow-node="(\w+)"|(data-flow-label>)/g, (match, id?: string) => {
    if (!id) return match + state.charAt(0).toUpperCase() + state.slice(1);
    const node = frame.nodes[id];
    if (!node) throw new Error(`The markup has a node "${id}" that isn't in the scene.`);
    state = node.state;
    const style = Object.entries(nodeStyles(node)).map(([name, value]) => `${name}:${value}`).join(";");
    return `${match} data-state="${node.state}"${style ? ` style="${style}"` : ""}`;
  });
}
