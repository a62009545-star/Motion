import { createHighlighter } from "shiki";
import { CodeFrame } from "./code-frame";

const theme = {
  name: "orange-box",
  type: "dark" as const,
  colors: { "editor.background": "#17130f", "editor.foreground": "#ffffff" },
  settings: [
    { settings: { foreground: "#ffffff" } },
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#b4aea8" } },
    { scope: ["string", "constant.numeric", "constant.language"], settings: { foreground: "#ff9a70" } },
    { scope: ["keyword", "storage", "entity.name.tag"], settings: { foreground: "#ffffff", fontStyle: "bold" } },
  ],
};
const highlighter = createHighlighter({ themes: [theme], langs: ["ts", "tsx", "html", "css", "bash"] });

/** Highlighted at build time, so no highlighting code is sent to the browser. */
export async function Highlighted({ code, lang }: { code: string; lang: string }) {
  const html = (await highlighter).codeToHtml(code, {
    lang,
    theme: "orange-box",
    transformers: [
      {
        pre(node) {
          delete node.properties.tabindex;
          delete node.properties.style;
        },
      },
    ],
  });
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

export function CodeBlock({ code, lang, label = "Code" }: { code: string; lang: string; label?: string }) {
  return (
    <CodeFrame label={label}>
      <Highlighted code={code} lang={lang} />
    </CodeFrame>
  );
}
