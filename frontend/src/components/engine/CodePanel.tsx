import { useMemo } from "react";
import { buildMarkerMap, getActiveLine } from "../../lib/markerMap";
import { usePlaybackStore } from "../../store/playback";
import { useWorkspaceStore } from "../../store/workspace";
import type { ApproachMeta, Language, StepTrace } from "../../types/content";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

interface CodePanelProps {
  approaches: ApproachMeta[];
  codeFiles: Record<string, string>;
  traces: Record<string, StepTrace>;
}

const LANGUAGES: Array<{ id: Language; label: string }> = [
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
  { id: "cpp", label: "C++" },
];

export function CodePanel({ approaches, codeFiles, traces }: CodePanelProps) {
  const approach = useWorkspaceStore((s) => s.approach);
  const language = useWorkspaceStore((s) => s.language);
  const setApproach = useWorkspaceStore((s) => s.setApproach);
  const setLanguage = useWorkspaceStore((s) => s.setLanguage);
  const currentStep = usePlaybackStore((s) => s.currentStep);

  const activeApproach = approaches.find((a) => a.id === approach) ?? approaches[0];
  const codeKey = activeApproach ? `${activeApproach.id}:${language}` : "";
  const source = codeFiles[codeKey] ?? "// Select an approach and language";

  const markerMap = useMemo(() => buildMarkerMap(source), [source]);
  const trace = activeApproach ? traces[activeApproach.id] : undefined;
  const activeMarker = trace?.steps[currentStep]?.marker;
  const activeLine = getActiveLine(markerMap, activeMarker);

  const lines = useMemo(() => source.split(/\r?\n/), [source]);

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-bg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3 py-2">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Approaches">
          {approaches.map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={activeApproach?.id === item.id ? "active" : "default"}
              onClick={() => setApproach(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-1" role="tablist" aria-label="Languages">
          {LANGUAGES.map((lang) => (
            <Button
              key={lang.id}
              size="sm"
              variant={language === lang.id ? "active" : "ghost"}
              onClick={() => setLanguage(lang.id)}
            >
              {lang.label}
            </Button>
          ))}
        </div>
      </div>

      {activeApproach && (
        <div className="flex items-center gap-2 border-b border-border bg-surface-alt px-3 py-1.5 text-xs">
          <span className="text-muted">Complexity:</span>
          <Badge tone="blue">Time {activeApproach.complexity.time}</Badge>
          <Badge tone="purple">Space {activeApproach.complexity.space}</Badge>
          {activeMarker && (
            <span className="ml-auto font-mono text-accent-yellow">@{activeMarker}</span>
          )}
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-auto font-mono text-xs leading-6">
        {lines.map((lineText, idx) => {
          const lineNum = idx + 1;
          const isCurrent = activeLine === lineNum;
          return (
            <div
              key={lineNum}
              data-active={isCurrent ? "true" : "false"}
              className={`flex px-3 ${
                isCurrent
                  ? "border-l-2 border-accent-yellow bg-accent-yellow-soft font-semibold text-fg"
                  : "border-l-2 border-transparent text-fg"
              }`}
            >
              <span className="w-8 shrink-0 select-none text-right pr-3 text-muted">
                {lineNum}
              </span>
              <pre className="whitespace-pre">{lineText || " "}</pre>
            </div>
          );
        })}
      </div>
    </div>
  );
}
