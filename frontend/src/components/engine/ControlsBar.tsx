import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { useEffect } from "react";
import { usePlaybackStore } from "../../store/playback";
import { Button } from "../ui/Button";

export function ControlsBar() {
  const currentStep = usePlaybackStore((s) => s.currentStep);
  const totalSteps = usePlaybackStore((s) => s.totalSteps);
  const playing = usePlaybackStore((s) => s.playing);
  const speed = usePlaybackStore((s) => s.speed);
  const togglePlay = usePlaybackStore((s) => s.togglePlay);
  const stepBack = usePlaybackStore((s) => s.stepBack);
  const stepForward = usePlaybackStore((s) => s.stepForward);
  const seek = usePlaybackStore((s) => s.seek);
  const tick = usePlaybackStore((s) => s.tick);
  const setSpeed = usePlaybackStore((s) => s.setSpeed);
  const reset = usePlaybackStore((s) => s.reset);

  useEffect(() => {
    if (!playing) return undefined;
    const intervalMs = Math.max(120, Math.round(700 / speed));
    const timer = window.setInterval(() => tick(), intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, speed, tick]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface px-4 py-2.5">
      <div className="flex items-center gap-1.5">
        <Button size="sm" onClick={reset} aria-label="Reset playback" disabled={totalSteps === 0}>
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
        <Button
          size="sm"
          onClick={stepBack}
          aria-label="Step back"
          disabled={totalSteps === 0 || currentStep <= 0}
        >
          <SkipBack className="h-3.5 w-3.5" />
        </Button>
        <Button
          size="sm"
          variant="active"
          onClick={togglePlay}
          aria-label={playing ? "Pause" : "Play"}
          disabled={totalSteps <= 1}
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{playing ? "Pause" : "Play"}</span>
        </Button>
        <Button
          size="sm"
          onClick={stepForward}
          aria-label="Step forward"
          disabled={totalSteps === 0 || currentStep >= totalSteps - 1}
        >
          <SkipForward className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="flex min-w-[180px] flex-1 items-center gap-2">
        <span className="w-16 text-xs font-mono text-muted">
          {totalSteps > 0 ? `${currentStep + 1} / ${totalSteps}` : "0 / 0"}
        </span>
        <input
          type="range"
          aria-label="Step scrubber"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={currentStep}
          disabled={totalSteps <= 1}
          onChange={(e) => seek(Number(e.target.value))}
          className="h-1.5 flex-1 cursor-pointer accent-accent-blue"
        />
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="speed-range" className="text-xs text-muted">
          Speed {speed.toFixed(2)}x
        </label>
        <input
          id="speed-range"
          type="range"
          aria-label="Playback speed"
          min={0.25}
          max={4}
          step={0.25}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="h-1.5 w-24 cursor-pointer accent-accent-blue"
        />
      </div>
    </div>
  );
}
