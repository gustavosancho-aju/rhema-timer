import { describe, expect, it } from "vitest";
import {
  estimateClockOffset,
  formatBrasiliaTime,
  msToNextSecond,
} from "./brasilia-time";

describe("formatBrasiliaTime", () => {
  it("converte UTC para Brasília (UTC-3)", () => {
    expect(formatBrasiliaTime(Date.UTC(2026, 11, 26, 21, 30, 5))).toBe(
      "18:30:05",
    );
  });

  it("mostra meia-noite como 00, não 24", () => {
    expect(formatBrasiliaTime(Date.UTC(2026, 11, 26, 3, 0, 0))).toBe(
      "00:00:00",
    );
  });
});

describe("estimateClockOffset", () => {
  it("é zero quando os relógios coincidem", () => {
    expect(estimateClockOffset(1000, 1100, 1200)).toBe(0);
  });

  it("corrige um aparelho atrasado", () => {
    expect(estimateClockOffset(1000, 61_100, 1200)).toBe(60_000);
  });
});

describe("msToNextSecond", () => {
  it("calcula o tempo até a virada do segundo", () => {
    expect(msToNextSecond(5250)).toBe(750);
    expect(msToNextSecond(5000)).toBe(1000);
  });
});
