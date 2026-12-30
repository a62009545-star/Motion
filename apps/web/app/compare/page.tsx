import type { Metadata } from "next";
import { ChoiceList } from "@/components/choices";
import { DateText } from "@/components/date";
import { ScrollTable } from "@/components/scroll-table";
import { lastChecked, libraries, rows } from "@/lib/compare";

export const metadata: Metadata = {
  title: "Compare animation libraries",
  description:
    "What FlowMotion, GSAP, Motion, Anime.js and React Spring can do, with a source for every fact, and when to choose each one.",
  alternates: { canonical: "/compare" },
};

export default function Compare() {
  return (
    <div className="shell py-[clamp(2.5rem,6vw,5rem)]">
      <h1 className="text-title">Compare animation libraries</h1>
      <p className="mt-5 max-w-[36em] text-lead">
        Each entry links to the file it came from, published by that library&apos;s own team. Last checked{" "}
        <DateText iso={lastChecked} />.
      </p>
      <p className="mt-6 max-w-[42em] bg-tape p-5 text-tape-ink">
        We make FlowMotion, so read this with that in mind. It is new and unpublished. The others have years of use
        behind them, and most do more.
      </p>

      <ScrollTable label="Feature comparison">
        <table className="w-full min-w-[60rem] border-collapse text-left">
          <thead>
            <tr className="border-b-3 border-ink align-bottom">
              <th scope="col" className="sticky left-0 w-36 bg-page py-3 pr-4 md:w-48">
                Feature
              </th>
              {libraries.map(({ key, name, version }) => (
                <th key={key} scope="col" className="py-3 pr-4 text-xl leading-tight font-bold">
                  {name}
                  <span className="block text-base font-normal text-ink-soft">{version}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.topic} className="border-b border-rule">
                <th scope="row" className="sticky left-0 bg-page py-1 pr-4 font-semibold">
                  {row.topic}
                </th>
                {libraries.map(({ key }) => {
                  const fact = row[key];
                  return (
                    <td key={key} className="py-1 pr-4">
                      {fact ? (
                        <a
                          href={fact.source}
                          className="tap leading-snug underline decoration-rule decoration-2 underline-offset-4 transition-colors duration-(--hover) hover:decoration-current"
                        >
                          {fact.text}
                        </a>
                      ) : (
                        <span className="tap text-ink-soft">{key === "flowmotion" ? "No" : "Not found"}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollTable>
      <p className="mt-5 max-w-[42em] text-ink-soft">
        &ldquo;Not found&rdquo; means we looked in the package and didn&apos;t find it. An add-on or another
        package may still do it. The libraries&apos; documentation sites haven&apos;t been checked yet.
      </p>

      <h2 className="mt-[clamp(3.5rem,8vw,6rem)] text-title">Which one to choose</h2>
      <ChoiceList />
    </div>
  );
}
