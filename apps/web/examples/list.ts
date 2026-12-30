import { slideIn, stagger } from "flowmotion";

export default function run() {
  return slideIn(".inbox li", { from: "left", delay: stagger(80) });
}
