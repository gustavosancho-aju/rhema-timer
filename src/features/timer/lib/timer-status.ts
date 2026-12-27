import type { Timer } from "./schema";

/**
 * Timer exibido nas telas, mas que ainda não começou a contar: fica gravado
 * como pausado no zero, para não exigir um status novo no banco.
 */
export function isCued(timer: Pick<Timer, "status" | "elapsedMs">): boolean {
  return timer.status === "paused" && timer.elapsedMs === 0;
}
