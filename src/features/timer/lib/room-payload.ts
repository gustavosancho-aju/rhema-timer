// Monta o estado completo de uma sala a partir do Postgres (Neon). As telas
// consultam esse estado periodicamente — ver hooks/use-realtime-timer.ts.
import { getRoomState } from "./room-state";
import { listTimers } from "./timers";
import type { Timer } from "./schema";

export function serializeTimer(t: Timer) {
  return {
    ...t,
    startedAt: t.startedAt ? t.startedAt.getTime() : null,
    scheduledStart: t.scheduledStart ? t.scheduledStart.getTime() : null,
    createdAt: t.createdAt.getTime(),
    updatedAt: t.updatedAt.getTime(),
  };
}

/** Monta o payload completo de estado da sala (timers + estado efêmero). */
export async function buildRoomStatePayload(roomId: string) {
  const [timers, ephemeral] = await Promise.all([
    listTimers(roomId),
    getRoomState(roomId),
  ]);
  const serialized = timers.map(serializeTimer);
  const active = serialized.find(
    (t) => t.status === "running" || t.status === "paused",
  );
  return {
    type: "room:state" as const,
    timers: serialized,
    activeTimerId: active?.id ?? null,
    blackout: ephemeral.blackout,
    focusMode: ephemeral.focusMode,
    alert: ephemeral.alert,
    currentMessage: ephemeral.currentMessage,
    flashAt: ephemeral.flashAt,
  };
}
