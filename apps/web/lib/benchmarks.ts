/** Add a run only after it has been measured. The page lists every result, including losses. */
export type Run = {
  date: string;
  device: string;
  browser: string;
  /** What a reader needs to know to read the numbers fairly. */
  notes: string;
  versions: Record<string, string>;
  /** Median per test id, per library. null: the library can't do this test. */
  results: Record<string, Record<string, number | null>>;
};

export const libraries = ["FlowMotion", "GSAP", "Motion", "Anime.js", "React Spring"] as const;

export const tests = [
  {
    id: "size",
    name: "Download size",
    unit: "kB, gzip",
    method: "One script that moves one element, bundled, minified and compressed. React itself isn't counted for React Spring.",
  },
  {
    id: "start",
    name: "Start 1,000 elements",
    unit: "ms",
    method: "Time from the call to the first painted frame.",
  },
  {
    id: "frame",
    name: "Run 1,000 elements",
    unit: "ms per frame",
    method: "Script time per frame, over one second of a five-second move. Style, layout and paint aren't counted.",
  },
  {
    id: "seek",
    name: "Jump in a long sequence",
    unit: "ms per jump",
    method: "Script time for a jump to one of 100 set times, in a sequence of 1,000 steps on 1,000 elements.",
  },
] as const;

export const runs: readonly Run[] = [
  {
    "date": "2026-12-30",
    "device": "4-core Intel(R) Xeon(R) Processor @ 2.60GHz",
    "browser": "Chromium 159.0.8154.112, headless",
    "notes": "Measured on a shared cloud computer without a screen, so compare the libraries with each other, not with your own device. Only script time is counted in the last two tests. Work that a library hands to the browser isn't, and that can favour Motion.",
    "versions": {
      "FlowMotion": "Not published yet",
      "GSAP": "3.15.1",
      "Motion": "15.0.3",
      "Anime.js": "5.1.0",
      "React Spring": "10.1.2"
    },
    "results": {
      "size": {
        "FlowMotion": 3.33,
        "GSAP": 27.8,
        "Motion": 31.1,
        "Anime.js": 14.7,
        "React Spring": 17.4
      },
      "start": {
        "FlowMotion": 35.6,
        "GSAP": 58.3,
        "Motion": 94.9,
        "Anime.js": 37.3,
        "React Spring": 103
      },
      "frame": {
        "FlowMotion": 1.85,
        "GSAP": 1.1,
        "Motion": 0.0674,
        "Anime.js": 0.828,
        "React Spring": 4.29
      },
      "seek": {
        "FlowMotion": 1.71,
        "GSAP": 0.789,
        "Motion": 2.49,
        "Anime.js": 0.575,
        "React Spring": null
      }
    }
  },
];
