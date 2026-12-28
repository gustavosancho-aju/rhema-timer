import { eq, ne } from "drizzle-orm";
import { getDb } from "@/shared/lib/db";
import { roomState, type RoomState } from "./schema";

export interface EphemeralState {
  blackout: boolean;
  focusMode: boolean;
  /** Viewer piscando até a equipe parar. */
  alert: boolean;
  currentMessage: { id: string; text: string; color: string } | null;
  /** Momento do último flash (epoch ms); 0 se nunca houve. */
  flashAt: number;
}

// `room_state.updated_at` guarda só o momento do último flash, para não exigir
// uma coluna nova. Por isso as demais mudanças não podem alterá-la.
const NO_FLASH = new Date(0);
// Data reservada na mesma coluna: alerta ligado (um flash que não termina).
const ALERT_ON = new Date("9999-01-01T00:00:00Z");

const DEFAULT: EphemeralState = {
  blackout: false,
  focusMode: false,
  alert: false,
  currentMessage: null,
  flashAt: 0,
};

export function toEphemeral(row: RoomState | undefined): EphemeralState {
  if (!row) return DEFAULT;
  const alert = row.updatedAt.getTime() === ALERT_ON.getTime();
  return {
    blackout: row.blackout,
    focusMode: row.focusMode,
    alert,
    currentMessage:
      row.messageId && row.messageText
        ? {
            id: row.messageId,
            text: row.messageText,
            color: row.messageColor ?? "white",
          }
        : null,
    flashAt: alert ? 0 : row.updatedAt.getTime(),
  };
}

export async function getRoomState(roomId: string): Promise<EphemeralState> {
  const rows = await getDb()
    .select()
    .from(roomState)
    .where(eq(roomState.roomId, roomId));
  return toEphemeral(rows[0]);
}

export async function setRoomState(
  roomId: string,
  patch: Partial<{
    blackout: boolean;
    focusMode: boolean;
    messageId: string | null;
    messageText: string | null;
    messageColor: string | null;
  }>,
): Promise<EphemeralState> {
  const [row] = await getDb()
    .insert(roomState)
    .values({ roomId, ...patch, updatedAt: NO_FLASH })
    .onConflictDoUpdate({
      target: roomState.roomId,
      set: patch,
    })
    .returning();
  return toEphemeral(row);
}

/** Liga ou desliga o alerta (Viewer piscando até a equipe parar). */
export async function setAlert(roomId: string, active: boolean): Promise<void> {
  const updatedAt = active ? ALERT_ON : NO_FLASH;
  await getDb()
    .insert(roomState)
    .values({ roomId, updatedAt })
    .onConflictDoUpdate({ target: roomState.roomId, set: { updatedAt } });
}

/**
 * Registra um flash; as telas o percebem na próxima consulta. Não faz nada com
 * o alerta ligado, para não desligá-lo.
 */
export async function triggerFlash(roomId: string): Promise<void> {
  const updatedAt = new Date();
  await getDb()
    .insert(roomState)
    .values({ roomId, updatedAt })
    .onConflictDoUpdate({
      target: roomState.roomId,
      set: { updatedAt },
      setWhere: ne(roomState.updatedAt, ALERT_ON),
    });
}
