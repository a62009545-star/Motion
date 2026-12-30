import { BreakIt } from "@/components/break-it";
import { Hero } from "@/components/hero";
import { PageTape, type Section } from "@/components/page-tape";

const sections: Section[] = [
  { id: "top", label: "Start" },
  { id: "break-it", label: "Break it, rewind it" },
];

export default function Home() {
  return (
    <>
      <Hero />
      <PageTape sections={sections}>
        <BreakIt />
      </PageTape>
    </>
  );
}
