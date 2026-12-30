"use client";

import { type ReactNode, useState } from "react";
import { type Topic, topics } from "@/lib/demos";
import { Choice } from "./controls";

export function Gallery({ items }: { items: { id: string; topics: readonly Topic[]; content: ReactNode }[] }) {
  const [topic, setTopic] = useState("All");
  const matches = (item: { topics: readonly Topic[] }) => topic === "All" || item.topics.some((name) => name === topic);
  const count = items.filter(matches).length;
  return (
    <>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Choice label="Show" options={["All", ...topics].map((name) => [name, name] as const)} value={topic} onChange={setTopic} />
        <p role="status" data-needs-js className="py-2">{count} examples</p>
      </div>
      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-[clamp(3rem,6vw,5rem)]">
        {/* Hidden, not removed, so a setting you changed is still there when you come back. */}
        {items.map((item) => (
          <section key={item.id} id={item.id} hidden={!matches(item)}>
            {item.content}
          </section>
        ))}
      </div>
    </>
  );
}
