import type { Metadata } from "next";
import Content from "@/content/changelog.mdx";

export const metadata: Metadata = {
  title: "Changelog",
  description: "What changed in each version of FlowMotion.",
  alternates: { canonical: "/changelog" },
};

export default function Changelog() {
  return (
    <div className="shell py-[clamp(2.5rem,6vw,5rem)]">
      <h1 className="text-title">Changelog</h1>
      <div className="prose">
        <Content />
      </div>
    </div>
  );
}
