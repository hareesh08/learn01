import { useEffect } from "react";
import { usePlaybackStore } from "../store/playback";
import { useThemeStore } from "../store/theme";

const SPEED_OPTIONS = [0.25, 0.5, 1, 1.5, 2, 4];

/**
 * Global keyboard shortcuts per rules.md §5.5:
 * Space = play/pause, Left/Right = step back/forward, [/] = speed, T = toggle theme.
 */
export function useHotkeys(): void {
  const togglePlay = usePlaybackStore((s) => s.togglePlay);
  const stepForward = usePlaybackStore((s) => s.stepForward);
  const stepBack = usePlaybackStore((s) => s.stepBack);
  const speed = usePlaybackStore((s) => s.speed);
  const setSpeed = usePlaybackStore((s) => s.setSpeed);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable) {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepForward();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepBack();
      } else if (e.key === "[") {
        const idx = SPEED_OPTIONS.findIndex((v) => v >= speed);
        const nextIdx = Math.max(0, (idx === -1 ? 2 : idx) - 1);
        setSpeed(SPEED_OPTIONS[nextIdx]);
      } else if (e.key === "]") {
        const idx = SPEED_OPTIONS.findIndex((v) => v >= speed);
        const nextIdx = Math.min(SPEED_OPTIONS.length - 1, (idx === -1 ? 2 : idx) + 1);
        setSpeed(SPEED_OPTIONS[nextIdx]);
      } else if (e.key === "t" || e.key === "T") {
        toggleTheme();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePlay, stepForward, stepBack, speed, setSpeed, toggleTheme]);
}
