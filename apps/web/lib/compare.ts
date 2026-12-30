/**
 * Every fact points at a file the library's own team published to npm.
 * `proof` is text that must appear in that file: `pnpm --filter web check:sources`
 * fetches each one and fails if it is gone.
 */
export const lastChecked = "2026-12-30";

const npm = "https://cdn.jsdelivr.net/npm";
const files = {
  gsap: `${npm}/gsap@3.15.1`,
  motion: `${npm}/motion@15.0.3`,
  motionDom: `${npm}/motion-dom@15.0.3/dist/index.d.ts`,
  framer: `${npm}/framer-motion@15.0.3/dist`,
  anime: `${npm}/animejs@5.1.0`,
  spring: `${npm}/@react-spring/core@10.1.2/dist/react-spring_core.modern.d.mts`,
  springWeb: `${npm}/@react-spring/web@10.1.2`,
  springShared: `${npm}/@react-spring/shared@10.1.2/dist/react-spring_shared.modern.d.mts`,
} as const;

/** Files in this repository, so FlowMotion's own claims can be checked the same way. */
const ours = "https://github.com/a62009545-star/Motion/blob/HEAD/packages";

export const libraries = [
  { key: "flowmotion", name: "FlowMotion", version: "Not published yet" },
  { key: "gsap", name: "GSAP", version: "3.15.1" },
  { key: "motion", name: "Motion", version: "15.0.3" },
  { key: "anime", name: "Anime.js", version: "5.1.0" },
  { key: "spring", name: "React Spring", version: "10.1.2" },
] as const;

export type LibraryKey = (typeof libraries)[number]["key"];
export type Fact = { text: string; source: string; proof: string };
/** null: we looked in the published package and did not find it. */
export type Row = { topic: string } & Record<LibraryKey, Fact | null>;

const fact = (text: string, source: string, proof: string): Fact => ({ text, source, proof });

export const rows: readonly Row[] = [
  {
    topic: "Licence",
    flowmotion: fact("MIT", `${ours}/flowmotion/package.json`, '"license": "MIT"'),
    gsap: fact("GSAP standard licence, free for commercial use", `${files.gsap}/README.md`, "FREE, even for commercial use"),
    motion: fact("MIT", `${files.motion}/package.json`, '"license": "MIT"'),
    anime: fact("MIT", `${files.anime}/package.json`, '"license": "MIT"'),
    spring: fact("MIT", `${files.springWeb}/package.json`, '"license": "MIT"'),
  },
  {
    topic: "Works with",
    flowmotion: fact("Any HTML page, with React components", `${ours}/flowmotion/package.json`, '"react": "^18.2.0 || ^19.0.0"'),
    gsap: fact("Any framework, with a React hook package", `${files.gsap}/README.md`, "useGSAP()"),
    motion: fact("JavaScript, React and Vue", `${files.motion}/README.md`, "First-class React, JavaScript, and Vue packages"),
    anime: fact("JavaScript, and accepts React refs", `${files.anime}/dist/modules/types/index.d.ts`, "export type ReactRef"),
    spring: fact("React", `${files.springWeb}/package.json`, '"react-dom"'),
  },
  {
    topic: "Pause and resume",
    flowmotion: fact("Yes", `${ours}/flowmotion/src/animation.ts`, "pause(): this"),
    gsap: fact("Yes", `${files.gsap}/types/animation.d.ts`, "resume(from?"),
    motion: fact("Yes", files.motionDom, "pause: () => void"),
    anime: fact("Yes", `${files.anime}/dist/modules/timer/timer.d.ts`, "resume(): this"),
    spring: fact("Yes", files.spring, "resume(): void"),
  },
  {
    topic: "Jump to a time",
    flowmotion: fact("Yes, seek()", `${ours}/flowmotion/src/animation.ts`, "seek(time: number): this"),
    gsap: fact("Yes, seek()", `${files.gsap}/types/animation.d.ts`, "seek(time:"),
    motion: fact("Yes, set time", files.motionDom, "The current time of the animation, in seconds"),
    anime: fact("Yes, seek()", `${files.anime}/dist/modules/timer/timer.d.ts`, "seek(time: number"),
    spring: null,
  },
  {
    topic: "Sequences",
    flowmotion: fact("Timelines", `${ours}/flowmotion/src/animation.ts`, "export function timeline("),
    gsap: fact("Timelines", `${files.gsap}/types/gsap-core.d.ts`, "function timeline("),
    motion: fact("Sequence arrays", `${files.framer}/dom.d.ts`, "AnimationSequence"),
    anime: fact("Timelines", `${files.anime}/dist/modules/timeline/timeline.d.ts`, "class Timeline extends Timer"),
    spring: fact("useChain", files.spring, "declare function useChain("),
  },
  {
    topic: "Springs",
    flowmotion: fact("Yes", `${ours}/flowmotion/src/spring.ts`, "export function spring("),
    gsap: null,
    motion: fact("Yes", `${files.motion}/README.md`, "Gestures, springs, layout transitions"),
    anime: fact("Yes", `${files.anime}/dist/modules/easings/spring/index.d.ts`, "export function spring("),
    spring: fact("Yes, the default", files.spring, "interface SpringProps"),
  },
  {
    topic: "Stagger",
    flowmotion: fact("Yes", `${ours}/flowmotion/src/helpers.ts`, "export function stagger("),
    gsap: fact("Yes", `${files.gsap}/types/gsap-core.d.ts`, "stagger?: NumberValue"),
    motion: fact("Yes", files.motionDom, "declare function stagger("),
    anime: fact("Yes", `${files.anime}/dist/modules/utils/stagger.d.ts`, "export function stagger("),
    spring: fact("useTrail", files.spring, "declare function useTrail"),
  },
  {
    topic: "Scroll-linked",
    flowmotion: null,
    gsap: fact("ScrollTrigger", `${files.gsap}/types/scroll-trigger.d.ts`, "declare class ScrollTrigger"),
    motion: fact("Yes", `${files.motion}/README.md`, "scroll-linked effects"),
    anime: fact("onScroll", `${files.anime}/dist/modules/events/scroll.d.ts`, "export const onScroll"),
    spring: fact("useScroll", files.spring, "declare const useScroll"),
  },
  {
    topic: "Layout transitions",
    flowmotion: null,
    gsap: fact("Flip plugin", `${files.gsap}/README.md`, "FLIP</a> animations"),
    motion: fact("Yes", `${files.motion}/README.md`, "layout transitions"),
    anime: fact("createLayout", `${files.anime}/dist/modules/layout/layout.d.ts`, "export function createLayout("),
    spring: null,
  },
  {
    topic: "Drag",
    flowmotion: null,
    gsap: fact("Draggable plugin", `${files.gsap}/README.md`, 'import Draggable from "gsap/Draggable"'),
    motion: fact("Yes", files.motionDom, 'MotionNodeOptions["drag"]'),
    anime: fact("Draggable", `${files.anime}/dist/modules/draggable/draggable.d.ts`, "export class Draggable"),
    spring: null,
  },
  {
    topic: "SVG shape morphing",
    flowmotion: null,
    gsap: fact("MorphSVG plugin", `${files.gsap}/README.md`, "MorphSVGPlugin"),
    motion: null,
    anime: fact("morphTo", `${files.anime}/dist/modules/svg/morphto.d.ts`, "morphTo"),
    spring: null,
  },
  {
    topic: "Text splitting",
    flowmotion: null,
    gsap: fact("SplitText plugin", `${files.gsap}/types/split-text.d.ts`, "declare class SplitText"),
    motion: null,
    anime: fact("Yes", `${files.anime}/dist/modules/text/split.d.ts`, "export class TextSplitter"),
    spring: null,
  },
  {
    topic: "Reduced motion",
    flowmotion: fact("Followed automatically", `${ours}/flowmotion/src/animation.ts`, "prefers-reduced-motion: reduce"),
    gsap: fact("Through matchMedia()", `${files.gsap}/README.md`, "accessibility-friendly"),
    motion: fact("useReducedMotion", `${files.framer}/index.d.ts`, "declare function useReducedMotion("),
    anime: fact("Through scope media queries", `${files.anime}/dist/modules/types/index.d.ts`, "mediaQueries?:"),
    spring: fact("useReducedMotion", files.springShared, "declare const useReducedMotion"),
  },
];

export const choices = [
  {
    name: "Choose FlowMotion when",
    text: "You want common interface motion, such as things appearing, lists, hover, modals and menus, from a small library with little to learn. It's new, so expect changes.",
  },
  {
    name: "Choose GSAP when",
    text: "You need animation tied to the scroll position, SVG morphing, text splitting or dragging, or you want a library with years of use behind it. It's free, including for commercial use, under its own licence.",
  },
  {
    name: "Choose Motion when",
    text: "You're animating an interface in React, Vue or JavaScript and want gestures, layout transitions and scroll effects built in. It's MIT licensed.",
  },
] as const;
