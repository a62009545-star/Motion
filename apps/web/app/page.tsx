import type { Metadata } from "next";
import { Choices } from "@/components/choices";
import { Features, Parts } from "@/components/features";
import { Hero } from "@/components/hero";
import { PageTape, type Section } from "@/components/page-tape";
import { QuickStart } from "@/components/quick-start";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const sections: Section[] = [
  { id: "top", label: "Start" },
  { id: "features", label: "What you can do" },
  { id: "parts", label: "Ready-made parts" },
  { id: "quick-start", label: "Quick start" },
  { id: "choose", label: "When to use something else" },
];

export default function Home() {
  return (
    <>
      <Hero />
      <PageTape sections={sections}>
        <Features />
        <Parts />
        <QuickStart />
        <Choices />
      </PageTape>
    </>
  );
}
