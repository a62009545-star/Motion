import { tabs } from "flowmotion/ui";

export default function run() {
  return tabs(document.querySelector<HTMLElement>(".plans")!);
}
