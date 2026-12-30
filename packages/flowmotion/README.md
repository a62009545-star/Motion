# flowmotion

Animate anything on a web page with one line of code. Early version, not on npm yet.

```ts
import { animate, hover, inView, slideIn, stagger, timeline } from "flowmotion";

animate("#box", { x: 200, rotate: 90 });
slideIn(".card", { delay: stagger(80) });
hover(".button", { scale: 1.1 });
inView(".photo", (photo) => slideIn(photo));

timeline()
  .add("#title", { y: [40, 0], opacity: [0, 1] })
  .add("#text", { opacity: [0, 1] }, { gap: -200 });
```

- **Ready-made effects:** `fadeIn`, `slideIn`, `popIn`, `blurIn`, `shake`.
- **Controls:** `animate` and `timeline` return an animation with `play`, `pause`, `reverse`, `seek`, `restart` and `cancel`.
- **Values:** a single value starts from where the element is now. A list such as `[0, 1]` sets the start too.
- **In React:** pass `ref.current` inside an effect, and call `cancel()` when it cleans up.
- **Reduced motion:** when the visitor has it switched on, movement is skipped and fades stay.

`pnpm demo` builds the try-it page into `demo/out`.
