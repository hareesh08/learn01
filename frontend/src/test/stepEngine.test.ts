import { describe, expect, it } from "vitest";
import { buildMarkerMap, getActiveLine } from "../lib/markerMap";
import { nextStep, prevStep, seekStep, tickStep } from "../lib/stepEngine";

describe("stepEngine", () => {
  it("clamps next, prev, and seek bounds", () => {
    expect(nextStep(0, 5)).toBe(1);
    expect(nextStep(4, 5)).toBe(4);
    expect(prevStep(0, 5)).toBe(0);
    expect(prevStep(3, 5)).toBe(2);
    expect(seekStep(99, 5)).toBe(4);
    expect(seekStep(-3, 5)).toBe(0);
  });

  it("stops playing at the last step on tick", () => {
    expect(tickStep(2, 4)).toEqual({ step: 3, playing: true });
    expect(tickStep(3, 4)).toEqual({ step: 3, playing: false });
  });
});

describe("markerMap", () => {
  it("maps @step markers to 1-based line numbers", () => {
    const code = [
      "def solve():",
      "    l, r = 0, n - 1  # @step:init",
      "    area = 1  # @step:calc_area",
    ].join("\n");
    const map = buildMarkerMap(code);
    expect(getActiveLine(map, "init")).toBe(2);
    expect(getActiveLine(map, "calc_area")).toBe(3);
    expect(getActiveLine(map, "missing")).toBeNull();
  });
});
