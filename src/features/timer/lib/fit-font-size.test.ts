import { describe, expect, it } from "vitest";
import { largestFittingSize } from "./fit-font-size";

describe("largestFittingSize", () => {
  it("finds the largest size that fits", () => {
    expect(largestFittingSize(16, 900, (s) => s <= 237)).toBe(237);
  });

  it("returns the maximum when everything fits", () => {
    expect(largestFittingSize(16, 900, () => true)).toBe(900);
  });

  it("returns the minimum when nothing fits", () => {
    expect(largestFittingSize(16, 900, () => false)).toBe(16);
  });

  it("handles a box smaller than the minimum size", () => {
    expect(largestFittingSize(16, 5, () => true)).toBe(16);
  });
});
