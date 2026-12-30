import { Tabs } from "flowmotion/react";

export function Delivery() {
  return (
    <Tabs
      label="Delivery"
      items={[
        { label: "Standard", content: "Arrives in three to five days." },
        { label: "Express", content: "Arrives tomorrow if you order by noon." },
        { label: "Pick up", content: "Ready at the shop in two hours." },
      ]}
    />
  );
}
