/** Add a run only after it has been measured. The page lists every result, including losses. */
export type Run = {
  date: string;
  device: string;
  browser: string;
  versions: Record<string, string>;
  /** Median per test id, per library. null: the library can't do this test. */
  results: Record<string, Record<string, number | null>>;
};

export const libraries = ["FlowMotion", "GSAP", "Motion", "Anime.js", "React Spring"] as const;

export const tests = [
  { id: "size", name: "Download size", unit: "kB, gzip", method: "Bundle one script that moves one element, then compress it." },
  { id: "start", name: "Start 1,000 elements", unit: "ms", method: "Time from the call to the first painted frame." },
  { id: "frame", name: "Run 1,000 elements", unit: "ms per frame", method: "Script time per frame over a five-second run." },
  { id: "seek", name: "Jump in a long sequence", unit: "ms", method: "Move to 100 set times in a sequence of 1,000 steps." },
] as const;

export const runs: readonly Run[] = [];
