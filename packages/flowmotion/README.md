# flowmotion

Animate anything on a web page with one line of code. This is an early version, so names and options may still change.

```bash
npm install flowmotion
```

```ts
import { animate, hover, reveal, slideIn, stagger, timeline } from "flowmotion";

animate("#box", { x: 200, rotate: 90 });
slideIn(".card", { delay: stagger(80) });
hover(".button", { scale: 1.1 });
reveal(".photo");

timeline()
  .add("#title", { y: [40, 0], opacity: [0, 1] })
  .add("#text", { opacity: [0, 1] }, { gap: -200 });
```

- **Ready-made effects:** `fadeIn`, `slideIn`, `popIn`, `blurIn`, `shake`, and ways out such as `fadeOut`.
- **Controls:** `animate` and `timeline` return an animation with `play`, `pause`, `reverse`, `seek`, `restart` and `cancel`.
- **Values:** a single value starts from where the element is now. A list such as `[0, 1]` sets the start too.
- **UI parts:** `modal`, `dropdown`, `tabs`, `accordion` and `toast` from `flowmotion/ui`.
- **React:** `Animate`, `useMotion` and the same UI parts from `flowmotion/react`.
- **Reduced motion:** when the visitor has it switched on, movement is skipped and fades stay.

The guides are in [apps/web/content/docs](https://github.com/a62009545-star/Motion/tree/HEAD/apps/web/content/docs).
