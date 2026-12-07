import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WaterTankVisualizer } from "../components/engine/WaterTankVisualizer";

const SAMPLE_HEIGHTS = [1, 8, 6, 2, 5, 4, 8, 3, 7];

describe("WaterTankVisualizer", () => {
  const config = { maxBars: 20, showArea: true, pointerLabels: ["L", "R"] as [string, string] };

  it("renders step 0, middle step, and last step deterministically", () => {
    const { rerender } = render(
      <WaterTankVisualizer
        config={config}
        input={{ height: SAMPLE_HEIGHTS }}
        state={{ l: 0, r: 8, best: 0 }}
        narration="Initialize pointers."
      />
    );
    expect(screen.getByRole("img", { name: /water tank/i })).toBeInTheDocument();
    expect(screen.getByText("Initialize pointers.")).toBeInTheDocument();

    rerender(
      <WaterTankVisualizer
        config={config}
        input={{ height: SAMPLE_HEIGHTS }}
        state={{ l: 1, r: 8, area: 49, best: 49 }}
        highlight={{ bars: [1, 8], tone: "green" }}
        narration="New best area 49."
      />
    );
    expect(screen.getByText("49", { selector: "strong.text-accent-green" })).toBeInTheDocument();

    rerender(
      <WaterTankVisualizer
        config={config}
        input={{ height: SAMPLE_HEIGHTS }}
        state={{ l: 4, r: 4, best: 49 }}
        narration="Pointers met. Done."
      />
    );
    expect(screen.getByText("Pointers met. Done.")).toBeInTheDocument();
  });
});
