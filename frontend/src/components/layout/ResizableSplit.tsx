import { useRef, useState, type ReactNode } from "react";

interface ResizableSplitProps {
  left: ReactNode;
  right: ReactNode;
}

export function ResizableSplit({ left, right }: ResizableSplitProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [leftPct, setLeftPct] = useState(46);

  const startDrag = () => {
    const onMove = (ev: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setLeftPct(Math.max(25, Math.min(75, pct)));
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  return (
    <div
      ref={containerRef}
      className="flex min-h-0 flex-1 flex-col xl:flex-row"
    >
      <section
        aria-label="Code and documentation panel"
        style={{ flexBasis: `${leftPct}%` }}
        className="flex min-h-0 min-w-0 flex-col overflow-hidden border-b border-border xl:border-b-0 xl:border-r"
      >
        {left}
      </section>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panels"
        onMouseDown={startDrag}
        className="hidden w-1.5 shrink-0 cursor-col-resize bg-border/50 transition-colors hover:bg-accent-blue xl:block"
      />

      <section
        aria-label="Visualizer panel"
        className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
      >
        {right}
      </section>
    </div>
  );
}
