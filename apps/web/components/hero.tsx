import { site } from "@/lib/site";
import { InstallCommand } from "./install-command";
import { OrderDemo } from "./order-demo";

export function Hero() {
  return (
    <section id="top" data-field-hero className="bg-field text-field-ink">
      <div className="shell pb-[clamp(2.25rem,4.5vw,4rem)]">
        <h1 className="max-w-[11.5em] pt-[clamp(2rem,5vw,4.5rem)] text-display">
          Play back what your software just did
        </h1>
        <div className="mt-7 grid items-end gap-6 md:grid-cols-2 md:gap-12">
          <p className="text-lead">
            FlowMotion is an open-source TypeScript animation engine. It turns live events, such as API requests, logs
            and AI agent steps, into motion you can pause, rewind and replay.
          </p>
          <div>
            {!site.published && <p className="mb-2 text-base">Not on npm yet. This will be the install command:</p>}
            <InstallCommand command={site.install} />
          </div>
        </div>
      </div>
      <OrderDemo />
    </section>
  );
}
