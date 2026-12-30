import { animated, useSpring } from "@react-spring/web";
import { createRoot } from "react-dom/client";
const App = () => <animated.i style={useSpring({ from: { x: 0 }, to: { x: 300 } })} />;
createRoot(document.querySelector("#a")!).render(<App />);
