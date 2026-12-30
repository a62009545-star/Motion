import type { Metadata } from "next";
import { BreakIt } from "@/components/break-it";
import { Choices } from "@/components/choices";
import { Hero } from "@/components/hero";
import { PageTape, type Section } from "@/components/page-tape";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const sections: Section[] = [
  { id: "top", label: "Start" },
  { id: "break-it", label: "Break it, rewind it" },
  { id: "choose", label: "When to use something else" },
];

export default function Home() {
  return (
    <>
      <Hero />
      <PageTape sections={sections}>
        <BreakIt />
        <Choices />
      </PageTape>
    </>
  );
}
