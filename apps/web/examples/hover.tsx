import { Animate } from "flowmotion/react";

export function Tiles() {
  return (
    <div className="tiles">
      <Animate as="button" hover={{ y: -12 }}>Lift</Animate>
      <Animate as="button" hover={{ scale: 1.12 }}>Grow</Animate>
      <Animate as="button" hover={{ rotate: -6, backgroundColor: "#ff5a1f" }}>Tilt</Animate>
      <Animate as="button" press={{ scale: 0.88 }}>Press</Animate>
    </div>
  );
}
