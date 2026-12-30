"use client";

import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { bracketMatching, HighlightStyle, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { drawSelection, EditorView, highlightActiveLine, keymap, lineNumbers } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { useEffect, useRef } from "react";

const colours = HighlightStyle.define([
  { tag: tags.comment, color: "#b4aea8" },
  { tag: [tags.string, tags.number, tags.bool], color: "#ff9a70" },
  { tag: [tags.keyword, tags.tagName], fontWeight: "700" },
]);

const theme = EditorView.theme(
  {
    "&": { height: "100%", backgroundColor: "#17130f", color: "#fff", fontSize: "0.875rem" },
    ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.6" },
    ".cm-gutters": { backgroundColor: "#17130f", color: "#b4aea8", border: "0" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "#2b2620" },
    ".cm-cursor": { borderLeft: "2px solid #fff" },
    "&.cm-focused": { outline: "3px solid #ff5a1f", outlineOffset: "-3px" },
    ".cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": { backgroundColor: "#6b3a22" },
  },
  { dark: true },
);

type EditorProps = { initial: string; lang: "ts" | "html"; label: string; onChange: (text: string) => void };

/** Tab moves focus out, as it does everywhere else on the page, so nobody gets stuck in here. */
export default function Editor({ initial, lang, label, onChange }: EditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });

  useEffect(() => {
    const view = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: initial,
        extensions: [
          lineNumbers(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          highlightActiveLine(),
          syntaxHighlighting(colours),
          lang === "ts" ? javascript({ typescript: true }) : html(),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          EditorView.contentAttributes.of({ "aria-label": label, tabindex: "0" }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) latest.current(update.state.doc.toString());
          }),
          theme,
        ],
      }),
    });
    return () => view.destroy();
  }, [initial, lang, label]);

  return <div ref={host} className="h-full" />;
}
