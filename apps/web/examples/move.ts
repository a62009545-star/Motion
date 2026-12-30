import { animate } from "flowmotion";

export default function run() {
  const track = document.querySelector<HTMLElement>(".track")!;
  const puck = document.querySelector<HTMLElement>(".puck")!;

  document.querySelectorAll<HTMLElement>(".spots button").forEach((button, i) => {
    button.onclick = () => {
      const room = track.clientWidth - puck.offsetWidth;
      animate(puck, { x: (room * i) / 2 }, { spring: { stiffness: 120, damping: 12 } });
    };
  });
}
