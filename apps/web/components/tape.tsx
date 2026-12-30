import type { Frame } from "@/lib/hero-frame";

/** The timeline strip under the hero. */
export function Tape({ frame }: { frame: Frame }) {
  const x = (t: number) => `${(t / frame.duration) * 100}%`;
  return (
    <div aria-hidden="true" className="relative h-18 bg-tape">
      {frame.marks.map((mark) => (
        <i
          key={mark.at}
          className={`absolute top-0 -translate-x-1/2 bg-tape-ink ${mark.failed ? "h-11 w-3.5" : "h-6 w-[3px]"}`}
          style={{ left: x(mark.at) }}
        />
      ))}
      <i className="absolute bottom-0 left-0 h-3 bg-tape-ink" style={{ width: x(frame.time) }} />
      <i className="absolute inset-y-0 w-2 bg-tape-ink" style={{ left: x(frame.time) }} />
    </div>
  );
}
