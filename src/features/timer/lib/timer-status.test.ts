import { describe, expect, it } from "vitest";
import { isCued, isTimeUp } from "./timer-status";

describe("isCued", () => {
  it("reconhece o timer exibido que ainda não começou", () => {
    expect(isCued({ status: "paused", elapsedMs: 0 })).toBe(true);
  });

  it("não confunde com um timer pausado no meio da contagem", () => {
    expect(isCued({ status: "paused", elapsedMs: 1500 })).toBe(false);
  });

  it("ignora timers parados, rodando ou finalizados", () => {
    expect(isCued({ status: "idle", elapsedMs: 0 })).toBe(false);
    expect(isCued({ status: "running", elapsedMs: 0 })).toBe(false);
    expect(isCued({ status: "finished", elapsedMs: 0 })).toBe(false);
  });
});

describe("isTimeUp", () => {
  const now = 1_000_000;
  const running = {
    type: "countdown" as const,
    status: "running" as const,
    duration: 60,
    elapsedMs: 0,
    startedAt: new Date(now - 60_000),
  };

  it("acusa o countdown que zerou ou está negativo", () => {
    expect(isTimeUp(running, now)).toBe(true);
    expect(isTimeUp(running, now + 30_000)).toBe(true);
  });

  it("não acusa antes do zero", () => {
    expect(isTimeUp(running, now - 1)).toBe(false);
  });

  it("soma o tempo acumulado antes de uma pausa", () => {
    const paused = { ...running, status: "paused" as const, startedAt: null };
    expect(isTimeUp({ ...paused, elapsedMs: 61_000 }, now)).toBe(true);
    expect(isTimeUp({ ...paused, elapsedMs: 59_000 }, now)).toBe(false);
    expect(isTimeUp({ ...running, elapsedMs: 5_000 }, now - 5_000)).toBe(true);
  });

  it("ignora outros tipos e timers fora do ar", () => {
    expect(isTimeUp({ ...running, type: "countup" }, now)).toBe(false);
    expect(isTimeUp({ ...running, status: "idle" }, now)).toBe(false);
    expect(isTimeUp({ ...running, status: "finished" }, now)).toBe(false);
  });
});
