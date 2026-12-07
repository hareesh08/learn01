import { useEffect, useId, useState } from "react";
import { useThemeStore } from "../../store/theme";
import type { ParsedMermaid } from "../../types/content";

export function MermaidView({ data }: { data: ParsedMermaid }) {
  const theme = useThemeStore((s) => s.theme);
  const uid = useId().replace(/:/g, "");
  const [svgs, setSvgs] = useState<Array<{ id: string; title: string; svg: string }>>([]);

  useEffect(() => {
    let cancelled = false;
    async function renderAll() {
      const mermaid = (await import("mermaid")).default;
      mermaid.initialize({
        startOnLoad: false,
        theme: theme === "dark" ? "dark" : "default",
      });
      const rendered: Array<{ id: string; title: string; svg: string }> = [];
      for (let i = 0; i < data.diagrams.length; i += 1) {
        const d = data.diagrams[i];
        try {
          const { svg } = await mermaid.render(`mmd_${uid}_${i}_${theme}`, d.code);
          rendered.push({ id: d.id, title: d.title, svg });
        } catch {
          rendered.push({
            id: d.id,
            title: d.title,
            svg: `<pre>${d.code}</pre>`,
          });
        }
      }
      if (!cancelled) setSvgs(rendered);
    }
    void renderAll();
    return () => {
      cancelled = true;
    };
  }, [data, theme, uid]);

  return (
    <div className="space-y-4 overflow-auto p-4">
      {svgs.map((item) => (
        <div key={item.id} className="rounded border border-border bg-surface p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
            {item.title}
          </h3>
          <div
            className="overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: item.svg }}
          />
        </div>
      ))}
    </div>
  );
}
