"use client";

import { useEffect, useState } from "react";
import {
  estimateClockOffset,
  formatBrasiliaTime,
  msToNextSecond,
} from "@/features/timer/lib/brasilia-time";

const RESYNC_INTERVAL_MS = 10 * 60 * 1000;

/**
 * Horário de Brasília (HH:MM:SS), acertado pelo relógio do servidor. Sem
 * resposta do servidor, usa o relógio do aparelho. É null até montar no
 * navegador, para o HTML do servidor não divergir do cliente.
 */
export function useBrasiliaTime(): string | null {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    let stopped = false;
    let offset = 0;
    let nextTick: ReturnType<typeof setTimeout> | undefined;

    function tick() {
      clearTimeout(nextTick);
      const now = Date.now() + offset;
      setTime(formatBrasiliaTime(now));
      nextTick = setTimeout(tick, msToNextSecond(now));
    }

    async function sync() {
      try {
        const sentAt = Date.now();
        const res = await fetch("/api/timer/time", { cache: "no-store" });
        const receivedAt = Date.now();
        if (!res.ok) return;
        const { now } = (await res.json()) as { now: number };
        if (stopped) return;
        offset = estimateClockOffset(sentAt, now, receivedAt);
        tick();
      } catch {
        // Sem rede: mantém o último acerto conhecido.
      }
    }

    nextTick = setTimeout(tick, 0);
    sync();
    const resync = setInterval(sync, RESYNC_INTERVAL_MS);

    return () => {
      stopped = true;
      clearTimeout(nextTick);
      clearInterval(resync);
    };
  }, []);

  return time;
}
