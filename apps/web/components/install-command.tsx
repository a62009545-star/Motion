import { CopyButton } from "./copy-button";

export function InstallCommand({ command }: { command: string }) {
  return (
    <div className="flex min-h-13 items-center justify-between gap-3 bg-box p-1 pl-4 text-box-ink">
      <code className="py-2 font-mono text-[0.9375rem] leading-snug select-all">{command}</code>
      <CopyButton text={command} />
    </div>
  );
}
