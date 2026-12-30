export const topics = ["Motion", "Reacts to you", "UI parts"] as const;
export type Topic = (typeof topics)[number];

type Example = {
  title: string;
  text: string;
  topic: Topic;
  /** Plays once by itself, so it gets a button to play it again. */
  replay?: true;
  /** Several steps, so it gets a slider too. */
  scrub?: true;
};

export const examples = {
  list: { title: "Lists that arrive in order", text: "One line moves every item. stagger() starts them one after another.", topic: "Motion", replay: true },
  receipt: { title: "Steps you can rewind", text: "Join moves into a timeline, then play it, or drag to any moment.", topic: "Motion", replay: true, scrub: true },
  hover: { title: "Hover, focus and press", text: "Point at a tile, or reach it with the Tab key. Each one goes back by itself.", topic: "Reacts to you" },
  reveal: { title: "Appear on scroll", text: "Scroll the list. Items stay hidden until they come into view.", topic: "Reacts to you" },
  move: { title: "Change your mind halfway", text: "Press another button while it moves. A spring turns around without a jump.", topic: "Reacts to you" },
  shake: { title: "Say no", text: "Send the form to see it. The message says what happened, and the shake gets it noticed.", topic: "Reacts to you" },
  modal: { title: "Modal", text: "Animates in and out. Escape and a click outside close it, and focus goes back where it was.", topic: "UI parts" },
  dropdown: { title: "Dropdown", text: "Use the arrow keys, or type the first letter of an item.", topic: "UI parts" },
  tabs: { title: "Tabs", text: "The line slides to the tab you choose, and the panel comes from the same side.", topic: "UI parts" },
  accordion: { title: "Accordion", text: "Made of details elements, so it also works before JavaScript loads.", topic: "UI parts" },
  toast: { title: "Toast", text: "Leaves after five seconds, but waits while you point at it.", topic: "UI parts" },
} as const satisfies Record<string, Example>;

export type ExampleId = keyof typeof examples;
export const exampleIds = Object.keys(examples) as ExampleId[];
export const getExample = (id: ExampleId): Example => examples[id];
