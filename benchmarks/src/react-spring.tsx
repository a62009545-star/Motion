import { animated, useSprings } from "@react-spring/web";
import { createRoot } from "react-dom/client";
import { register } from "./shared.ts";

function Dots({ count, ms }: { count: number; ms: number }) {
  const [springs] = useSprings(count, () => ({
    from: { x: 0 },
    to: { x: 300 },
    config: { duration: ms, easing: (p: number) => 1 - (1 - p) ** 3 },
  }));
  return springs.map((style, i) => <animated.i key={i} className="dot" style={style} />);
}

// A React library, so it renders its own elements. It can't jump to a time.
register({
  start: (elements, ms) =>
    createRoot(document.querySelector("#host")!).render(<Dots count={elements.length} ms={ms} />),
});
