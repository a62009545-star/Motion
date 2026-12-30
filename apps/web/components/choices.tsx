import Link from "next/link";
import { choices } from "@/lib/compare";

export function ChoiceList() {
  return (
    <dl className="mt-10 grid gap-8">
      {choices.map(({ name, text }) => (
        <div key={name} className="grid gap-x-10 gap-y-1 border-t-3 border-ink pt-4 md:grid-cols-[14rem_minmax(0,1fr)]">
          <dt className="text-xl leading-snug font-bold">{name}</dt>
          <dd className="max-w-[38em]">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Choices() {
  return (
    <section id="choose" className="pb-[clamp(3.5rem,8vw,7rem)]">
      <h2 className="text-title">When to use something else</h2>
      <ChoiceList />
      <Link href="/compare" className="tap mt-8 bg-box px-5 font-semibold text-box-ink">
        Compare every feature
      </Link>
    </section>
  );
}
