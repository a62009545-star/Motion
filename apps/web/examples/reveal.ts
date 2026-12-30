import { reveal, stagger } from "flowmotion";

export default function run() {
  return reveal(".shelf li", { effect: "slide", delay: stagger(60) });
}
