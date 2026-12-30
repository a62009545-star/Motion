import { hover, slideIn } from "flowmotion";

const title = slideIn(".title");

hover(".again", { scale: 1.1 });
document.querySelector(".again")!.addEventListener("click", () => title.restart());
