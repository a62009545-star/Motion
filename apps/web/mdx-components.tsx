import type { MDXComponents } from "mdx/types";
import type { ComponentProps, ReactElement } from "react";
import { CodeBlock } from "@/components/code";
import { Example } from "@/components/example";
import { ExampleFile } from "@/components/example-file";
import { ReactQuickStart } from "@/components/react-quick-start";
import { Tabs } from "@/components/tabs";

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

const components: MDXComponents = { pre: Pre, table: Table, Example, ExampleFile, ReactQuickStart, Tabs };

export const useMDXComponents = (): MDXComponents => components;
