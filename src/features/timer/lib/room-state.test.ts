import { describe, expect, it } from "vitest";
import { toEphemeral } from "./room-state";
import type { RoomState } from "./schema";

function row(updatedAt: Date): RoomState {
  return {
    roomId: "sala",
    blackout: false,
    focusMode: false,
    messageId: null,
    messageText: null,
    messageColor: null,
    updatedAt,
  };
}

describe("toEphemeral", () => {
  it("lê um flash comum sem ligar o alerta", () => {
    const state = toEphemeral(row(new Date(5000)));
    expect(state.alert).toBe(false);
    expect(state.flashAt).toBe(5000);
  });

  it("lê a data reservada como alerta, sem contar como flash", () => {
    const state = toEphemeral(row(new Date("9999-01-01T00:00:00Z")));
    expect(state.alert).toBe(true);
    expect(state.flashAt).toBe(0);
  });

  it("sala sem estado gravado não está em alerta", () => {
    expect(toEphemeral(undefined).alert).toBe(false);
  });
});
