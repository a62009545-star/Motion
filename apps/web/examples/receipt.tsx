import { timeline } from "flowmotion";
import { useMotion } from "flowmotion/react";

export function Receipt() {
  const ref = useMotion<HTMLDivElement>((receipt) => {
    const [tick, paid, note] = receipt.children;
    return timeline()
      .add(receipt, { y: [80, 0], opacity: [0, 1] })
      .add(tick, { scale: [0, 1], rotate: [-90, 0] }, { spring: true })
      .add(paid, { x: [-30, 0], opacity: [0, 1] }, { gap: -400 })
      .add(note, { opacity: [0, 1] });
  });
  return (
    <div ref={ref} className="receipt">
      <i className="tick" />
      <p className="paid">Payment received</p>
      <p className="note">Your order is on its way.</p>
    </div>
  );
}
