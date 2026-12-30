import type { MDXComponents } from "mdx/types";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { CodeBlock } from "@/components/code";
import { Example } from "@/components/example";
import { Tabs } from "@/components/tabs";
import { site } from "@/lib/site";

function Pre({ children }: ComponentProps<"pre">) {
  const { className = "", children: code } = (children as ReactElement<{ className?: string; children: string }>).props;
  return <CodeBlock code={code.trimEnd()} lang={className.replace("language-", "") || "bash"} />;
}

function Table(props: ComponentProps<"table">) {
  return (
    <div role="group" aria-label="Table" tabIndex={0} className="overflow-x-auto">
      <table {...props} />
    </div>
  );
}

/** Shown until the package is on npm. */
const BeforeRelease = ({ children }: { children: ReactNode }) => (site.published ? null : children);

const components: MDXComponents = { BeforeRelease, pre: Pre, table: Table, Example, Tabs };

export const useMDXComponents = (): MDXComponents => components;
