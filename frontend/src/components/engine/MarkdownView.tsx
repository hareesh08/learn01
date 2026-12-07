import type { ParsedMarkdown } from "../../types/content";

export function MarkdownView({ doc }: { doc: ParsedMarkdown }) {
  const lines = doc.body.split(/\r?\n/);

  return (
    <article className="space-y-2 overflow-auto p-4 text-sm leading-relaxed text-fg">
      {lines.map((line, idx) => {
        if (line.startsWith("### ")) {
          return (
            <h3 key={idx} className="pt-2 text-sm font-semibold text-fg">
              {line.slice(4)}
            </h3>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <h2 key={idx} className="pt-3 text-base font-semibold text-fg">
              {line.slice(3)}
            </h2>
          );
        }
        if (line.startsWith("# ")) {
          return (
            <h1 key={idx} className="text-lg font-bold text-fg">
              {line.slice(2)}
            </h1>
          );
        }
        if (line.startsWith("- ")) {
          return (
            <li key={idx} className="ml-5 list-disc text-fg">
              {line.slice(2)}
            </li>
          );
        }
        if (!line.trim()) return <div key={idx} className="h-1" />;
        return (
          <p key={idx} className="text-fg">
            {line}
          </p>
        );
      })}
    </article>
  );
}
