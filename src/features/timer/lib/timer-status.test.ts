import { describe, expect, it } from "vitest";
import { isCued } from "./timer-status";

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
