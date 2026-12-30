import { timeline } from "flowmotion";

export default function run() {
  return timeline()
    .add(".receipt", { y: [80, 0], opacity: [0, 1] })
    .add(".tick", { scale: [0, 1], rotate: [-90, 0] }, { spring: true })
    .add(".paid", { x: [-30, 0], opacity: [0, 1] }, { gap: -400 })
    .add(".note", { opacity: [0, 1] });
}
