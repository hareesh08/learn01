import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { VisualizerProps } from "./types";

type AnyVisualizer = LazyExoticComponent<ComponentType<VisualizerProps<never, never>>>;

export const VISUALIZER_REGISTRY: Record<string, AnyVisualizer> = {
  water_tank: lazy(() =>
    import("./WaterTankVisualizer").then((m) => ({
      default: m.WaterTankVisualizer as unknown as ComponentType<VisualizerProps<never, never>>,
    }))
  ),
  array_pointers: lazy(() =>
    import("./ArrayPointersVisualizer").then((m) => ({
      default: m.ArrayPointersVisualizer as unknown as ComponentType<VisualizerProps<never, never>>,
    }))
  ),
};
