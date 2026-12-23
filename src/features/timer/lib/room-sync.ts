// Regras puras da sincronização por consulta periódica (polling) das telas.

export const POLL_INTERVAL_MS = 1000;
export const MAX_POLL_DELAY_MS = 5000;
export const REQUEST_TIMEOUT_MS = 8000;

// Uma falha isolada de rede não deve piscar "desconectado" no telão.
const FAILURES_TO_DISCONNECT = 3;

/** Espera até a próxima consulta; cresce a cada falha seguida, até o teto. */
export function nextPollDelay(failures: number): number {
  return Math.min(POLL_INTERVAL_MS * (failures + 1), MAX_POLL_DELAY_MS);
}

export function isDisconnected(failures: number): boolean {
  return failures >= FAILURES_TO_DISCONNECT;
}

/**
 * Indica se houve um flash desde a última consulta. `previous` é null na
 * primeira: um flash antigo não deve disparar ao abrir a tela.
 */
export function isNewFlash(previous: number | null, current: number): boolean {
  return previous !== null && current > previous;
}
