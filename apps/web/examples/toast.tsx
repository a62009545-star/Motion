import { toast } from "flowmotion/react";

export function Archive() {
  return (
    <button className="button" onClick={() => toast("Message archived", { action: { label: "Undo", onClick: () => {} } })}>
      Archive message
    </button>
  );
}
