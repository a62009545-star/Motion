import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { docPages } from "@/lib/doc-pages";
import { readHeadings } from "@/lib/docs";

type Props = { params: Promise<{ slug?: string[] }> };

export const dynamicParams = false;

export const generateStaticParams = () => docPages.map(({ slug }) => ({ slug: slug ? [slug] : [] }));

async function findPage({ params }: Props) {
  const slug = (await params).slug?.join("/") ?? "";
  const index = docPages.findIndex((page) => page.slug === slug);
  const page = docPages[index];
  if (!page) notFound();
  return { page, previous: docPages[index - 1], next: docPages[index + 1] };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { page } = await findPage(props);
  return { title: `${page.title} | Docs`, description: page.description, alternates: { canonical: page.href } };
}

export default async function Docs(props: Props) {
  const { page, previous, next } = await findPage(props);
  const { default: Content } = await import(`@/content/docs/${page.file}.mdx`);
  const headings = readHeadings(page).filter(({ level }) => level === 2);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-12 xl:grid-cols-[minmax(0,1fr)_12rem]">
      <article className="min-w-0">
        <h1 className="text-title">{page.title}</h1>
        <p className="mt-4 mb-8 max-w-[36em] text-lead">{page.description}</p>
        {headings.length > 1 && (
          <details className="mb-8 xl:hidden">
            <summary className="tap border-2 border-current px-4 font-semibold">On this page</summary>
            <Contents headings={headings} />
          </details>
        )}
        <div className="prose">
          <Content />
        </div>
        <nav aria-label="Previous and next" className="mt-16 flex flex-wrap justify-between gap-4 border-t-3 border-ink pt-4">
          {previous && <PageLink label="Previous" {...previous} />}
          {next && <PageLink label="Next" {...next} />}
        </nav>
      </article>
      <aside className="hidden xl:block">
        <div className="sticky top-10">
          <p className="font-bold">On this page</p>
          <Contents headings={headings} />
        </div>
      </aside>
    </div>
  );
}

function Contents({ headings }: { headings: { id: string; text: string }[] }) {
  return (
    <nav aria-label="On this page">
      <ul>
        {headings.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="tap leading-tight underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-(--hover) hover:decoration-current"
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function PageLink({ label, href, title }: { label: string; href: string; title: string }) {
  return (
    <Link href={href} className="tap font-semibold underline decoration-2 underline-offset-4">
      {label}: {title}
    </Link>
  );
}
