import { motion, useReducedMotion } from "framer-motion";
import type { WaterTankConfig } from "../../types/content";
import type { VisualizerProps } from "./types";

export interface WaterTankState {
  height?: number[];
  l?: number;
  r?: number;
  area?: number;
  best?: number;
}

export function WaterTankVisualizer({
  config,
  state,
  input,
  highlight,
  narration,
}: VisualizerProps<WaterTankConfig, WaterTankState>) {
  const reducedMotion = useReducedMotion();
  const rawHeights =
    state.height ??
    (Array.isArray(input?.height) ? (input.height as number[]) : []);
  const heights = rawHeights.slice(0, config.maxBars ?? 20);
  const maxH = Math.max(1, ...heights);
  const l = typeof state.l === "number" ? state.l : 0;
  const r = typeof state.r === "number" ? state.r : Math.max(0, heights.length - 1);
  const labels = config.pointerLabels ?? ["L", "R"];

  const width = 560;
  const height = 260;
  const padX = 28;
  const padBottom = 42;
  const plotH = height - padBottom - 24;
  const slotW = heights.length > 0 ? (width - padX * 2) / heights.length : 40;
  const barW = Math.max(10, slotW * 0.55);

  const validPointers = l >= 0 && r < heights.length && l < r;
  const waterH = validPointers ? Math.min(heights[l], heights[r]) : 0;
  const waterPx = (waterH / maxH) * plotH;
  const waterX = padX + l * slotW + slotW / 2;
  const waterW = validPointers ? (r - l) * slotW : 0;
  const waterY = height - padBottom - waterPx;

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3 font-mono">
          <span>
            {labels[0]}: <strong className="text-accent-yellow">{l}</strong>
          </span>
          <span>
            {labels[1]}: <strong className="text-accent-orange">{r}</strong>
          </span>
          {typeof state.area === "number" && (
            <span>
              Area: <strong className="text-accent-blue">{state.area}</strong>
            </span>
          )}
          {typeof state.best === "number" && (
            <span>
              Best: <strong className="text-accent-green">{state.best}</strong>
            </span>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Water tank two-pointer visualization"
        className="w-full rounded border border-border bg-surface"
      >
        {validPointers && (config.showArea ?? true) && (
          <motion.rect
            initial={false}
            animate={{ x: waterX, y: waterY, width: waterW, height: waterPx }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.2 }}
            fill="var(--accent-blue-soft)"
            stroke="var(--accent-blue)"
            strokeWidth={1.5}
          />
        )}

        {heights.map((val, idx) => {
          const barH = (val / maxH) * plotH;
          const x = padX + idx * slotW + (slotW - barW) / 2;
          const y = height - padBottom - barH;
          const isL = idx === l;
          const isR = idx === r;
          const isHighlighted = highlight?.bars?.includes(idx);

          let fill = "currentColor";
          if (isL) fill = "var(--accent-yellow)";
          else if (isR) fill = "var(--accent-orange)";
          else if (isHighlighted && highlight?.tone) {
            fill = `var(--accent-${highlight.tone})`;
          }

          return (
            <g key={idx}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(2, barH)}
                rx={2}
                fill={fill}
                opacity={isL || isR || isHighlighted ? 1 : 0.35}
              />
              <text
                x={x + barW / 2}
                y={y - 6}
                textAnchor="middle"
                fontSize={11}
                fill="currentColor"
              >
                {val}
              </text>
              <text
                x={x + barW / 2}
                y={height - 22}
                textAnchor="middle"
                fontSize={10}
                fill="var(--muted)"
              >
                {idx}
              </text>
              {(isL || isR) && (
                <text
                  x={x + barW / 2}
                  y={height - 6}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  fill={isL ? "var(--accent-yellow)" : "var(--accent-orange)"}
                >
                  {isL && isR ? `${labels[0]}/${labels[1]}` : isL ? labels[0] : labels[1]}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <p
        aria-live="polite"
        className="min-h-[2.25rem] rounded border border-border bg-surface px-3 py-2 text-xs text-fg"
      >
        {narration ?? "Step through the trace to inspect pointer movement."}
      </p>
    </div>
  );
}
