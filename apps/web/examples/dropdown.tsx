import { Dropdown } from "flowmotion/react";

export function Options() {
  return (
    <Dropdown
      label="Options"
      items={[
        { label: "Rename", onSelect: () => console.log("rename") },
        { label: "Duplicate", onSelect: () => console.log("duplicate") },
        { label: "Archive", onSelect: () => console.log("archive") },
      ]}
    />
  );
}
