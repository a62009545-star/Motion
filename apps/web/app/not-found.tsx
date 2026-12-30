import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <div aria-hidden="true" className="mt-10 flex h-18 gap-[18vw]">
        <div className="flex-1 bg-tape" />
        <div className="flex-1 bg-tape" />
      </div>
      <div className="shell py-20">
        <h1 className="text-title">This part of the tape is missing</h1>
        <p className="mt-5 max-w-[36em] text-lead">
          There is no page at this address. It may have moved, or the link may be wrong.
        </p>
        <Link href="/" className="tap mt-6 bg-box px-5 font-semibold text-box-ink">
          Go to the home page
        </Link>
      </div>
    </>
  );
}
