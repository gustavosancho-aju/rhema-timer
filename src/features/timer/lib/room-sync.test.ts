import { describe, expect, it } from "vitest";
import {
  isDisconnected,
  isNewFlash,
  MAX_POLL_DELAY_MS,
  nextPollDelay,
  POLL_INTERVAL_MS,
} from "./room-sync";

describe("nextPollDelay", () => {
  it("usa o intervalo normal quando não há falhas", () => {
    expect(nextPollDelay(0)).toBe(POLL_INTERVAL_MS);
  });

  it("aumenta a cada falha e respeita o teto", () => {
    expect(nextPollDelay(1)).toBeGreaterThan(nextPollDelay(0));
    expect(nextPollDelay(100)).toBe(MAX_POLL_DELAY_MS);
  });
});

describe("isDisconnected", () => {
  it("tolera falhas isoladas", () => {
    expect(isDisconnected(0)).toBe(false);
    expect(isDisconnected(2)).toBe(false);
  });

  it("acusa desconexão após três falhas seguidas", () => {
    expect(isDisconnected(3)).toBe(true);
  });
});

describe("isNewFlash", () => {
  it("ignora um flash antigo na primeira consulta", () => {
    expect(isNewFlash(null, 1000)).toBe(false);
  });

  it("dispara no primeiro flash da sala e nos seguintes", () => {
    expect(isNewFlash(0, 1000)).toBe(true);
    expect(isNewFlash(1000, 2000)).toBe(true);
  });

  it("não repete o mesmo flash", () => {
    expect(isNewFlash(1000, 1000)).toBe(false);
  });
});
