import { toast } from "flowmotion/ui";

export default function run() {
  document.querySelector<HTMLElement>(".archive")!.onclick = () => {
    toast("Message archived", {
      action: { label: "Undo", onClick: () => toast("Message restored") },
    });
  };
}
