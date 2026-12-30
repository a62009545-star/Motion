import { modal } from "flowmotion/ui";

export default function run() {
  const ask = modal(document.querySelector<HTMLDialogElement>(".confirm")!);

  document.querySelector(".ask")!.addEventListener("click", ask.open);
  document.querySelector(".ask-yes")!.addEventListener("click", ask.close);
  document.querySelector(".ask-no")!.addEventListener("click", ask.close);
  return ask; // site
}
