import type { Animation } from "flowmotion";
import accordion from "@/examples/accordion.ts";
import dropdown from "@/examples/dropdown.ts";
import hover from "@/examples/hover.ts";
import list from "@/examples/list.ts";
import modal from "@/examples/modal.ts";
import move from "@/examples/move.ts";
import receipt from "@/examples/receipt.ts";
import reveal from "@/examples/reveal.ts";
import shake from "@/examples/shake.ts";
import tabs from "@/examples/tabs.ts";
import toast from "@/examples/toast.ts";
import type { ExampleId } from "./examples";

/** The files the site shows, run as they are. */
export const runs: Record<ExampleId, () => Animation | { destroy(): void } | (() => void) | void> = {
  accordion, dropdown, hover, list, modal, move, receipt, reveal, shake, tabs, toast,
};
