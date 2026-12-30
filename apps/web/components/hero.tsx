import { heroFrame } from "@/lib/hero-frame";
import { site } from "@/lib/site";
import { FlowFrame } from "./flow-frame";
import { InstallCommand } from "./install-command";
import { Tape } from "./tape";

const control = "tap justify-center border-2 border-field-ink px-4 font-semibold disabled:border-dashed";

export function Hero() {
  return (
    <section id="top" data-field-hero className="bg-field text-field-ink">
      <div className="shell pb-6">
        <h1 className="max-w-[11.5em] pt-[clamp(2rem,5vw,4.5rem)] text-display">
          Play back what your software just did
        </h1>
        <div className="mt-7 grid items-end gap-6 md:grid-cols-2 md:gap-12">
          <p className="text-lead">
            FlowMotion is an open-source TypeScript animation engine. It turns live events, such as API requests, logs
            and AI agent steps, into motion you can pause, rewind and replay.
          </p>
          <InstallCommand command={site.install} />
        </div>

        <figure className="mt-[clamp(2.25rem,4.5vw,4rem)]">
          <FlowFrame nodes={heroFrame.nodes} />
          <figcaption className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="button" disabled className={control}>
              Remove the failure
            </button>
            <button type="button" disabled className={control}>
              Pause
            </button>
            <span className="font-semibold tabular-nums">
              {heroFrame.time.toFixed(1)} s, {heroFrame.message.toLowerCase()}
            </span>
            <span className="basis-full text-base">
              Still frame from a sample log. Playback and the install command are waiting on the engine packages.
            </span>
          </figcaption>
        </figure>
      </div>
      <Tape frame={heroFrame} />
    </section>
  );
}
