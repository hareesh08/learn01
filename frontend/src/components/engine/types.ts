import type { StepHighlight } from "../../types/content";

export interface VisualizerProps<TConfig, TState> {
  config: TConfig;
  state: TState;
  input?: Record<string, unknown>;
  highlight?: StepHighlight;
  narration?: string;
}
