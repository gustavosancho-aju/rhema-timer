import type { Timer } from "./schema";

/**
 * Timer exibido nas telas, mas que ainda não começou a contar: fica gravado
 * como pausado no zero, para não exigir um status novo no banco.
 */
export function isCued(timer: Pick<Timer, "status" | "elapsedMs">): boolean {
  return timer.status === "paused" && timer.elapsedMs === 0;
}

/** Countdown no ar (rodando ou pausado) que já consumiu todo o seu tempo. */
export function isTimeUp(
  timer: Pick<
    Timer,
    "type" | "status" | "duration" | "elapsedMs" | "startedAt"
  >,
  now: number = Date.now(),
): boolean {
  if (timer.type !== "countdown") return false;
  if (timer.status !== "running" && timer.status !== "paused") return false;
  const liveMs =
    timer.status === "running" && timer.startedAt
      ? now - timer.startedAt.getTime()
      : 0;
  return timer.elapsedMs + liveMs >= timer.duration * 1000;
}
