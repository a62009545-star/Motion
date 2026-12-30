import { Fragment } from "react";
import { site } from "@/lib/site";
import { HeroDemo } from "./hero-demo";
import { InstallCommand } from "./install-command";

export function Hero() {
  return (
    <section id="top" data-field-hero className="bg-field text-field-ink">
      <div className="shell pb-[clamp(2.25rem,4.5vw,4rem)]">
        <h1 id="headline" className="max-w-[9em] pt-[clamp(2rem,5vw,4.5rem)] text-display">
          {"Move anything with one line".split(" ").map((word) => (
            <Fragment key={word}>
              <span className="inline-block">{word}</span>{" "}
            </Fragment>
          ))}
        </h1>
        <div className="mt-7 mb-9 grid items-end gap-6 md:grid-cols-2 md:gap-12">
          <p className="text-lead">
            FlowMotion is a small, free animation library for any web page and for React. Pick an effect to move the
            headline. The line under the buttons is the code that does it.
          </p>
          <div>
            {!site.published && <p className="mb-2 text-base">Not on npm yet. This will be the install command:</p>}
            <InstallCommand command={site.install} />
          </div>
        </div>
        <HeroDemo />
      </div>
    </section>
  );
}
