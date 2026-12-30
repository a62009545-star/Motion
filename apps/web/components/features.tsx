import { demos, type DemoId } from "@/lib/demos";
import { Example } from "./example";

const shown: DemoId[] = ["timeline", "springs", "stagger", "states", "packets", "replay"];

export function Features() {
  return (
    <section id="features" className="pb-[clamp(3.5rem,8vw,7rem)]">
      <h2 className="text-title">What you can do with it</h2>
      <p className="mt-5 max-w-[36em] text-lead">
        Every picture here is drawn by FlowMotion, from the code beside it. Change a setting and the code changes too.
      </p>
      <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-[clamp(3rem,6vw,5rem)]">
        {shown.map((id) => (
          <div key={id}>
            <h3 className="text-[1.5rem]">{demos[id].title}</h3>
            <p className="mt-1 mb-5 max-w-[40em] text-ink-soft">{demos[id].text}</p>
            <Example id={id} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function OneLog() {
  return (
    <section id="one-log" className="pb-[clamp(3.5rem,8vw,7rem)]">
      <h2 className="text-title">One log, three views</h2>
      <p className="mt-5 mb-10 max-w-[36em] text-lead">{demos.views.text} Drag the timeline and they move together.</p>
      <Example id="views" />
    </section>
  );
}
