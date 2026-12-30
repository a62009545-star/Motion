import { accordion } from "flowmotion/ui";

export default function run() {
  return accordion(document.querySelector<HTMLElement>(".questions")!, { single: true });
}
