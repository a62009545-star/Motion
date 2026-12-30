import { shake } from "flowmotion";

export default function run() {
  const form = document.querySelector<HTMLFormElement>(".gift")!;
  const error = document.querySelector<HTMLElement>(".gift-error")!;

  form.onsubmit = (event) => {
    event.preventDefault();
    error.textContent = "That code doesn't work. Check it and try again.";
    shake(form);
  };
}
