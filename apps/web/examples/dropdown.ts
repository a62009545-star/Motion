import { dropdown } from "flowmotion/ui";

export default function run() {
  const button = document.querySelector<HTMLElement>(".more")!;
  const menu = document.querySelector<HTMLElement>(".more-menu")!;

  return dropdown(button, menu);
}
