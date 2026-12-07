import { useWorkspaceStore } from "../../store/workspace";
import type { AccentTone, ContentMeta } from "../../types/content";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

interface HeaderProps {
  meta: ContentMeta;
}

const DIFFICULTY_TONE: Record<string, AccentTone> = {
  easy: "green",
  medium: "yellow",
  hard: "red",
};

export function Header({ meta }: HeaderProps) {
  const activeTab = useWorkspaceStore((s) => s.activeTab);
  const setActiveTab = useWorkspaceStore((s) => s.setActiveTab);
  const tabs = meta.ui?.tabs ?? ["problem"];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="truncate text-lg font-semibold text-fg">{meta.title}</h1>
          {meta.difficulty && (
            <Badge tone={DIFFICULTY_TONE[meta.difficulty] ?? "neutral"}>
              {meta.difficulty}
            </Badge>
          )}
          {(meta.tags ?? []).map((tag) => (
            <Badge key={tag} tone="neutral">
              {tag}
            </Badge>
          ))}
        </div>
        {(meta.subtitle || meta.summary) && (
          <p className="mt-0.5 truncate text-xs text-muted">
            {meta.subtitle ?? meta.summary}
          </p>
        )}
      </div>

      <nav aria-label="Content sections" className="flex flex-wrap items-center gap-1">
        {tabs.map((tab) => (
          <Button
            key={tab}
            size="sm"
            variant={activeTab === tab ? "active" : "default"}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </Button>
        ))}
      </nav>
    </div>
  );
}
