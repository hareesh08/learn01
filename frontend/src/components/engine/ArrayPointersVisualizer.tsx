import type { ArrayPointersConfig } from "../../types/content";
import type { VisualizerProps } from "./types";

export interface ArrayPointersState {
  nums?: number[];
  l?: number;
  r?: number;
  sum?: number;
  target?: number;
  found?: boolean;
}

export function ArrayPointersVisualizer({
  config,
  state,
  input,
  highlight,
  narration,
}: VisualizerProps<ArrayPointersConfig, ArrayPointersState>) {
  const nums =
    state.nums ?? (Array.isArray(input?.nums) ? (input.nums as number[]) : []);
  const l = typeof state.l === "number" ? state.l : 0;
  const r = typeof state.r === "number" ? state.r : Math.max(0, nums.length - 1);
  const labels = config.pointerLabels ?? ["L", "R"];

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
        <span>
          {labels[0]}: <strong className="text-accent-yellow">{l}</strong>
        </span>
        <span>
          {labels[1]}: <strong className="text-accent-orange">{r}</strong>
        </span>
        {typeof state.sum === "number" && (
          <span>
            Sum: <strong className="text-accent-blue">{state.sum}</strong>
          </span>
        )}
        {typeof state.target === "number" && (
          <span>
            Target: <strong className="text-accent-purple">{state.target}</strong>
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 rounded border border-border bg-surface p-6">
        {nums.map((val, idx) => {
          const isL = idx === l;
          const isR = idx === r;
          const isHi = highlight?.indices?.includes(idx);
          const borderColor = isL
            ? "border-accent-yellow bg-accent-yellow-soft"
            : isR
              ? "border-accent-orange bg-accent-orange-soft"
              : isHi
                ? "border-accent-green bg-accent-green-soft"
                : "border-border bg-bg";

          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded border-2 font-mono text-sm font-semibold text-fg ${borderColor}`}
              >
                {val}
              </div>
              <span className="font-mono text-[11px] text-muted">{idx}</span>
              <span className="h-4 font-mono text-xs font-bold text-accent-blue">
                {isL && isR ? `${labels[0]}/${labels[1]}` : isL ? labels[0] : isR ? labels[1] : ""}
              </span>
            </div>
          );
        })}
      </div>

      <p
        aria-live="polite"
        className="min-h-[2.25rem] rounded border border-border bg-surface px-3 py-2 text-xs text-fg"
      >
        {narration ?? "Step through the trace to inspect array pointers."}
      </p>
    </div>
  );
}
