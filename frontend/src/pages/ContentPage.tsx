import { Suspense, useEffect } from "react";
import { useParams } from "react-router-dom";
import { CodePanel } from "../components/engine/CodePanel";
import { ControlsBar } from "../components/engine/ControlsBar";
import { MarkdownView } from "../components/engine/MarkdownView";
import { MermaidView } from "../components/engine/MermaidView";
import { VISUALIZER_REGISTRY } from "../components/engine/registry";
import { Header } from "../components/layout/Header";
import { ResizableSplit } from "../components/layout/ResizableSplit";
import { useContentStore } from "../store/content";
import { usePlaybackStore } from "../store/playback";
import { useWorkspaceStore } from "../store/workspace";

export function ContentPage() {
  const { "*": splat = "" } = useParams();
  const contentPath = splat.replace(/^\/+/, "");

  const loadBundle = useContentStore((s) => s.loadBundle);
  const bundle = useContentStore((s) => s.bundles[contentPath]);
  const loadingPath = useContentStore((s) => s.loadingPath);
  const error = useContentStore((s) => s.error);

  const activeTab = useWorkspaceStore((s) => s.activeTab);
  const approach = useWorkspaceStore((s) => s.approach);
  const setActivePath = useWorkspaceStore((s) => s.setActivePath);
  const setActiveTab = useWorkspaceStore((s) => s.setActiveTab);
  const setApproach = useWorkspaceStore((s) => s.setApproach);
  const setLanguage = useWorkspaceStore((s) => s.setLanguage);

  const currentStep = usePlaybackStore((s) => s.currentStep);
  const setTotalSteps = usePlaybackStore((s) => s.setTotalSteps);
  const reset = usePlaybackStore((s) => s.reset);

  useEffect(() => {
    setActivePath(contentPath);
    reset();
    void loadBundle(contentPath).then((loaded) => {
      if (!loaded) return;
      const defaultTab = loaded.meta.ui?.tabs?.[0] ?? "problem";
      setActiveTab(defaultTab);
      if (loaded.meta.approaches?.[0]) {
        const optimal = loaded.meta.approaches.find((a) => a.id === "optimal");
        setApproach((optimal ?? loaded.meta.approaches[0]).id);
      }
      if (loaded.meta.ui?.defaultLanguage) {
        setLanguage(loaded.meta.ui.defaultLanguage);
      }
    });
  }, [contentPath, loadBundle, reset, setActivePath, setActiveTab, setApproach, setLanguage]);

  const trace = bundle?.files.traces[approach];
  const stepsCount = trace?.steps.length ?? 0;

  useEffect(() => {
    setTotalSteps(stepsCount);
  }, [stepsCount, setTotalSteps]);

  if (loadingPath === contentPath && !bundle) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-muted">
        Loading workspace...
      </div>
    );
  }

  if (error && !bundle) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-sm text-accent-red">
        {error}
      </div>
    );
  }

  if (!bundle) return null;

  const { meta, files } = bundle;
  const activeStep = trace?.steps[currentStep];
  const visSpec = meta.visualizer;
  const Visualizer = visSpec ? VISUALIZER_REGISTRY[visSpec.type] : undefined;

  const leftPanel = (() => {
    if (activeTab === "diagram" && files.mermaid.diagrams) {
      return <MermaidView data={files.mermaid.diagrams} />;
    }
    if (activeTab === "facts") {
      const factEntries = Object.entries(files.facts);
      return (
        <div className="space-y-4 overflow-auto">
          {factEntries.map(([key, doc]) => (
            <div key={key} className="border-b border-border last:border-b-0">
              <MarkdownView doc={doc} />
            </div>
          ))}
        </div>
      );
    }
    if (activeTab === "concepts" && files.markdown.concepts) {
      return <MarkdownView doc={files.markdown.concepts} />;
    }
    if (activeTab === "problem" && files.markdown.problem) {
      return (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="max-h-48 overflow-auto border-b border-border">
            <MarkdownView doc={files.markdown.problem} />
          </div>
          {meta.approaches && (
            <CodePanel
              approaches={meta.approaches}
              codeFiles={files.code}
              traces={files.traces}
            />
          )}
        </div>
      );
    }
    if (meta.approaches) {
      return (
        <CodePanel
          approaches={meta.approaches}
          codeFiles={files.code}
          traces={files.traces}
        />
      );
    }
    const firstMd = Object.values(files.markdown)[0];
    return firstMd ? (
      <MarkdownView doc={firstMd} />
    ) : (
      <div className="p-4 text-sm text-muted">No content for this tab.</div>
    );
  })();

  const rightPanel = (() => {
    if (Visualizer && visSpec) {
      return (
        <Suspense
          fallback={
            <div className="flex flex-1 items-center justify-center text-xs text-muted">
              Loading visualizer...
            </div>
          }
        >
          <div className="flex-1 overflow-auto">
            <Visualizer
              config={visSpec.config as never}
              state={(activeStep?.state ?? {}) as never}
              input={trace?.input}
              highlight={activeStep?.highlight}
              narration={activeStep?.narration}
            />
          </div>
        </Suspense>
      );
    }
    if (files.mermaid.diagrams) {
      return <MermaidView data={files.mermaid.diagrams} />;
    }
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted">
        Select a problem to launch its interactive visualizer.
      </div>
    );
  })();

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <Header meta={meta} />
      <ResizableSplit left={leftPanel} right={rightPanel} />
      {meta.approaches && <ControlsBar />}
    </div>
  );
}
