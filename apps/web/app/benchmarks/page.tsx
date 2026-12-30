import type { Metadata } from "next";
import { DateText } from "@/components/date";
import { ScrollTable } from "@/components/scroll-table";
import { libraries, runs, tests } from "@/lib/benchmarks";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Benchmarks",
  description:
    "How FlowMotion measures up against GSAP, Motion, Anime.js and React Spring: the tests, the method and every result.",
  alternates: { canonical: "/benchmarks" },
};

export default function Benchmarks() {
  return (
    <div className="shell py-[clamp(2.5rem,6vw,5rem)]">
      <h1 className="text-title">Benchmarks</h1>
      <p className="mt-5 max-w-[36em] text-lead">
        {runs.length === 0
          ? "Nothing has been measured yet. This is the plan, so you can judge the method before you see a number."
          : "Every result is listed, including the tests FlowMotion loses."}
      </p>

      <h2 className="mt-14 text-[1.75rem] leading-tight">How each test works</h2>
      <dl className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2">
        {tests.map((test) => (
          <div key={test.id} className="border-t-3 border-ink pt-4">
            <dt className="text-xl font-bold">{test.name}</dt>
            <dd className="mt-1 max-w-[32em] text-ink-soft">{test.method}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 max-w-[40em]">
        Every library moves the same elements the same distance in a fresh browser tab, 10 times, in a random order. We
        publish the median, the library versions, the device, the browser and the date. Lower is better in every test.
        The{" "}
        <a
          href={`${site.repo}/tree/HEAD/benchmarks`}
          className="font-semibold underline decoration-2 underline-offset-4"
        >
          code is on GitHub
        </a>
        , so you can run it yourself.
      </p>

      {(runs.length > 0 ? runs : [null]).map((run) => (
        <section key={run ? run.date + run.device : "empty"} className="mt-14">
          <h2 className="text-[1.75rem] leading-tight">
            {run ? (
              <>
                {run.device}, <DateText iso={run.date} />
              </>
            ) : (
              "Results"
            )}
          </h2>
          <p className="mt-2 text-ink-soft">{run ? run.browser : "Device, browser and date: not measured yet"}</p>
          {run && <p className="mt-4 max-w-[42em]">{run.notes}</p>}
          <ScrollTable label={run ? `Results for ${run.device}` : "Results"}>
            <table className="w-full min-w-[52rem] border-collapse text-left tabular-nums">
              <thead>
                <tr className="border-b-3 border-ink align-bottom">
                  <th scope="col" className="sticky left-0 w-40 bg-page py-3 pr-4 md:w-56">
                    Test
                  </th>
                  {libraries.map((name) => (
                    <th key={name} scope="col" className="py-3 pr-4">
                      {name}
                      {run && <span className="block font-normal text-ink-soft">{run.versions[name]}</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tests.map((test) => (
                  <tr key={test.id} className="border-b border-rule">
                    <th scope="row" className="sticky left-0 bg-page py-3 pr-4 font-semibold">
                      {test.name}
                      <span className="block font-normal text-ink-soft">{test.unit}</span>
                    </th>
                    {libraries.map((name) => {
                      const value = run?.results[test.id]?.[name];
                      return (
                        <td key={name} className="py-3 pr-4 text-ink-soft">
                          {value === undefined ? "Not measured" : value === null ? "Can't do this" : value}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollTable>
        </section>
      ))}

      <p className="mt-10 max-w-[40em]">
        See a problem with the method?{" "}
        <a href={`${site.repo}/issues`} className="tap font-semibold underline decoration-2 underline-offset-4">
          Open an issue on GitHub
        </a>
      </p>
    </div>
  );
}
