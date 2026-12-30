import { Accordion } from "flowmotion/react";

export function Questions() {
  return (
    <Accordion
      single
      items={[
        { label: "Can I return it?", content: <p>Yes, within 30 days.</p> },
        { label: "Do you ship abroad?", content: <p>Yes. You see the price before you pay.</p> },
      ]}
    />
  );
}
