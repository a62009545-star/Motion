import { animate } from "flowmotion";
import { useRef } from "react";

export function Mover() {
  const puck = useRef<HTMLDivElement>(null);
  const move = (x: number) => animate(puck.current, { x }, { spring: { stiffness: 120, damping: 12 } });
  return (
    <>
      <div className="track"><div ref={puck} className="puck" /></div>
      <div className="spots">
        <button onClick={() => move(0)}>Left</button>
        <button onClick={() => move(100)}>Middle</button>
        <button onClick={() => move(200)}>Right</button>
      </div>
    </>
  );
}
