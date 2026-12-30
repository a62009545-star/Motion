"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { previewPage } from "@/lib/preview";
import { type Draft, pack, unpack } from "@/lib/share";
import { CopyButton } from "./copy-button";
import { buttonStyle } from "./button-style";

const Editor = dynamic(() => import("./editor"), {
  ssr: false,
  loading: () => <p className="p-4">Loading the editor…</p>,
});

export type PlaygroundExample = Draft & { id: string; title: string };

/** What the editors start from. A new object fills them again. */
type Source = Draft & { example: string; shared: boolean };

let engine: Promise<string> | undefined;
function loadEngine() {
  engine ??= fetch("/flowmotion.js").then((response) => {
    if (!response.ok) throw new Error("The library didn't load. Check your connection and run it again.");
    return response.text();
  });
  engine.catch(() => (engine = undefined));
  return engine;
}

async function compile({ code, html }: Draft, css: string) {
  const [{ transform }, text] = await Promise.all([import("sucrase"), loadEngine()]);
  const js = transform(code, { transforms: ["typescript"], disableESTransforms: true }).code;
  return previewPage({ js, html, css, engine: text });
}

export function Playground({ examples, css }: { examples: PlaygroundExample[]; css: string }) {
  const [source, setSource] = useState<Source>();
  const [draft, setDraft] = useState<Draft>({ code: "", html: "" });
  const [file, setFile] = useState<"code" | "html">("code");
  /** The HTML editor loads the first time it's opened. */
  const [htmlOpened, setHtmlOpened] = useState(false);
  const [page, setPage] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  /** False for code from a link, until the reader chooses to run it. */
  const [allowed, setAllowed] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const runs = useRef(0);

  const open = useCallback((next: Source) => {
    setSource(next);
    setDraft({ code: next.code, html: next.html });
    setAllowed(!next.shared);
    setProblem(null);
    setNotice("");
    if (next.shared) setPage("");
  }, []);

  useEffect(() => {
    async function read() {
      const hash = new URLSearchParams(location.hash.slice(1));
      const packed = hash.get("code");
      const example = examples.find(({ id }) => id === hash.get("example")) ?? examples[0]!;
      const fallback = { ...example, example: example.id, shared: false };
      if (!packed) return open(fallback);
      try {
        open({ ...(await unpack(packed)), example: "", shared: true });
      } catch {
        open(fallback);
        setNotice("This link is broken or incomplete, so you're seeing an example instead. Ask for the link again.");
      }
    }
    void read();
    const onHash = () => void read();
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, [examples, open]);

  const run = useCallback(
    async (draft: Draft) => {
      const id = ++runs.current;
      try {
        const next = await compile(draft, css);
        if (id === runs.current) setPage(`${next}<!-- ${id} -->`);
      } catch (error) {
        if (id === runs.current) setProblem(error instanceof Error ? error.message : String(error));
      }
    },
    [css],
  );

  useEffect(() => {
    if (!allowed || !draft.code) return;
    const timer = setTimeout(() => void run(draft), 500);
    return () => clearTimeout(timer);
  }, [allowed, draft, run]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.data?.from !== "flowmotion-preview") return;
      setProblem(event.data.error);
    };
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, []);

  async function shareLink() {
    const url = `${location.origin}/playground#code=${await pack(draft)}`;
    history.replaceState(null, "", url);
    return url;
  }

  return (
    <>
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3" data-needs-js>
        <label className="grid gap-1 font-semibold">
          Example
          <select
            value={source?.example ?? examples[0]!.id}
            onChange={(event) => (location.hash = `example=${event.target.value}`)}
            className="min-h-11 border-2 border-current bg-page px-3 font-normal"
          >
            {source?.example === "" && <option value="">From a link</option>}
            {examples.map(({ id, title }) => (
              <option key={id} value={id}>{title}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => { setAllowed(true); void run(draft); }} className={buttonStyle}>Run</button>
        <button type="button" onClick={() => source && open({ ...source })} className={buttonStyle}>Reset</button>
        <CopyButton text={shareLink} label="Copy a link" />
      </div>

      <p role="alert" className={notice ? "mt-5 bg-tape p-4 font-semibold text-tape-ink" : "sr-only"}>{notice}</p>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2" data-needs-js>
        <div className="flex h-[32rem] flex-col bg-box text-box-ink lg:h-[40rem]">
          <div className="flex">
            {(["code", "html"] as const).map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={file === name}
                onClick={() => {
                  setFile(name);
                  if (name === "html") setHtmlOpened(true);
                }}
                className="tap px-4 font-semibold focus-visible:-outline-offset-6 aria-pressed:bg-tape aria-pressed:text-tape-ink"
              >
                {name === "code" ? "TypeScript" : "HTML"}
              </button>
            ))}
          </div>
          {source &&
            (["code", "html"] as const).map((name) => (
              <div key={name} hidden={file !== name} className="min-h-0 flex-1">
                {(name === "code" || htmlOpened) && <Draftable source={source} name={name} onChange={(text) => setDraft((old) => ({ ...old, [name]: text }))} />}
              </div>
            ))}
        </div>
        <div className="flex h-[32rem] flex-col bg-stage text-stage-ink lg:h-[40rem]">
          {page ? (
            <iframe ref={frame} title="Preview" sandbox="allow-scripts" srcDoc={page} className="min-h-0 w-full flex-1" />
          ) : (
            <p className="flex-1 p-5">
              {source?.shared && !allowed
                ? "Someone else wrote this code. Read it, then choose Run to see it."
                : "Loading the preview…"}
            </p>
          )}
          <p role="status" className={problem ? "bg-tape p-4 font-semibold text-tape-ink" : "sr-only"}>
            {problem ?? "No errors"}
          </p>
        </div>
      </div>
      <p className="mt-4 max-w-[42em] text-ink-soft" data-needs-js>
        The preview updates as you type. It runs plain HTML and TypeScript, not React. A link holds your code itself, so nothing is saved on a server.
      </p>
      <noscript>
        <p className="bg-tape p-5 text-tape-ink">The playground needs JavaScript. You can read every example&apos;s code on the examples page.</p>
      </noscript>
    </>
  );
}

function Draftable({ source, name, onChange }: { source: Source; name: "code" | "html"; onChange: (text: string) => void }) {
  // Reset opens the same text again, so count openings to get a fresh editor.
  const [opened, setOpened] = useState({ source, count: 0 });
  if (opened.source !== source) setOpened({ source, count: opened.count + 1 });
  return (
    <Editor
      key={opened.count}
      initial={source[name]}
      lang={name === "code" ? "ts" : "html"}
      label={name === "code" ? "TypeScript editor" : "HTML editor"}
      onChange={onChange}
    />
  );
}
