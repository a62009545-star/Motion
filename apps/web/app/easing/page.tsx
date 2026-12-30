import type { Metadata } from "next";
import { EasingLab } from "@/components/easing-lab";

export const metadata: Metadata = {
  title: "Easing and springs",
  description: "Adjust a spring or an easing curve, see its shape and its motion, and copy the code.",
  alternates: { canonical: "/easing" },
};

export default function Easing() {
  return (
    <div className="shell py-[clamp(2.5rem,6vw,5rem)]">
      <h1 className="text-title">Easing and springs</h1>
      <p className="mt-5 mb-10 max-w-[36em] text-lead">
        Choose a spring for things that get interrupted, and a curve when you need an exact length. Change the settings,
        watch it move, then copy the code.
      </p>
      <EasingLab />
    </div>
  );
}
