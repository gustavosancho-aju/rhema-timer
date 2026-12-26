// Fuso IANA oficial do horário de Brasília.
const brasiliaFormatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** Formata um instante (epoch ms) como HH:MM:SS no horário de Brasília. */
export function formatBrasiliaTime(epochMs: number): string {
  return brasiliaFormatter.format(epochMs);
}

/**
 * Diferença entre o relógio do servidor e o do aparelho. Supõe que a resposta
 * foi gerada na metade do tempo de ida e volta da requisição.
 */
export function estimateClockOffset(
  sentAt: number,
  serverNow: number,
  receivedAt: number,
): number {
  return serverNow - (sentAt + receivedAt) / 2;
}

/** Milissegundos até a próxima virada de segundo. */
export function msToNextSecond(epochMs: number): number {
  return 1000 - (Math.floor(epochMs) % 1000);
}
