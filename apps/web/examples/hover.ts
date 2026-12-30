import { hover, press } from "flowmotion";

export default function run() {
  hover(".lift", { y: -12 });
  hover(".grow", { scale: 1.12 });
  hover(".tilt", { rotate: -6, backgroundColor: "#ff5a1f" });
  press(".push", { scale: 0.88 });
}
