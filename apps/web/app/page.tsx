import type { Metadata } from "next";
import { BreakIt } from "@/components/break-it";
import { Choices } from "@/components/choices";
import { Features, OneLog } from "@/components/features";
import { Hero } from "@/components/hero";
import { PageTape, type Section } from "@/components/page-tape";
import { ExamplesPreview, QuickStart } from "@/components/quick-start";
import { demoHtml } from "@/lib/example-files";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const sections: Section[] = [
  { id: "top", label: "Start" },
  { id: "break-it", label: "Break it, rewind it" },
  { id: "features", label: "What it can do" },
  { id: "one-log", label: "One log, three views" },
  { id: "quick-start", label: "Quick start" },
  { id: "choose", label: "When to use something else" },
  { id: "examples", label: "Examples" },
];

export default function Home() {
  return (
    <>
      <Hero />
      <PageTape sections={sections}>
        <BreakIt html={demoHtml("retry")} />
        <Features />
        <OneLog />
        <QuickStart />
        <Choices />
        <ExamplesPreview />
      </PageTape>
    </>
  );
}
