"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  isDisconnected,
  isNewFlash,
  nextPollDelay,
  REQUEST_TIMEOUT_MS,
} from "@/features/timer/lib/room-sync";
import {
  selectActiveTimer,
  useTimerStore,
  type TimerState,
} from "@/features/timer/store/timer-store";

type ClientType =
  | "controller"
  | "viewer"
  | "operator"
  | "moderator"
  | "agenda";

interface RoomStatePayload {
  timers: TimerState[];
  activeTimerId: string | null;
  blackout: boolean;
  focusMode: boolean;
  alert: boolean;
  currentMessage: { id: string; text: string; color: string } | null;
  flashAt: number;
}

/**
 * Sincroniza a tela com o estado da sala guardado no Postgres (Neon),
 * consultando-o a cada segundo. O relógio em si roda localmente; a consulta só
 * traz mudanças (play, pausa, mensagem etc.).
 */
export function useRealtimeTimer(roomId: string, clientType: ClientType) {
  const setRoomState = useTimerStore((s) => s.setRoomState);
  const setWsConnected = useTimerStore((s) => s.setWsConnected);
  const setBlackout = useTimerStore((s) => s.setBlackout);
  const setFocusMode = useTimerStore((s) => s.setFocusMode);
  const setAlert = useTimerStore((s) => s.setAlert);
  const setMessage = useTimerStore((s) => s.setMessage);
  const [flashPulse, setFlashPulse] = useState(0);
  const refreshRef = useRef<() => void>(() => {});

  const applyRoomState = useCallback(
    (p: RoomStatePayload) => {
      setRoomState(p.timers, p.activeTimerId);
      setBlackout(p.blackout);
      setFocusMode(p.focusMode);
      setAlert(p.alert);
      setMessage(p.currentMessage);
    },
    [setRoomState, setBlackout, setFocusMode, setAlert, setMessage],
  );

  // Envia um comando ao servidor e reconsulta o estado em seguida, para quem
  // comandou ver o resultado sem esperar a próxima consulta.
  const sendCommand = useCallback(
    (payload: Record<string, unknown>) => {
      fetch(`/api/timer/rooms/${roomId}/control`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .catch(() => {})
        .finally(() => refreshRef.current());
    },
    [roomId],
  );

  useEffect(() => {
    let stopped = false;
    let failures = 0;
    let lastBody: string | null = null;
    let lastFlashAt: number | null = null;
    let nextPoll: ReturnType<typeof setTimeout> | undefined;
    let current: AbortController | null = null;

    // Só a consulta mais recente vale: iniciar outra cancela a anterior, para
    // uma resposta atrasada não desfazer na tela um comando recém-enviado.
    async function poll() {
      clearTimeout(nextPoll);
      current?.abort();
      const request = new AbortController();
      current = request;
      const isStale = () => stopped || current !== request;
      const timeout = setTimeout(() => request.abort(), REQUEST_TIMEOUT_MS);

      try {
        const res = await fetch(`/api/timer/rooms/${roomId}/state`, {
          cache: "no-store",
          signal: request.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = await res.text();
        if (isStale()) return;

        // Sem mudanças, não mexe no store (evita renderizar a cada segundo).
        if (body !== lastBody) {
          const state = JSON.parse(body) as RoomStatePayload;
          applyRoomState(state);
          if (isNewFlash(lastFlashAt, state.flashAt)) {
            setFlashPulse((n) => n + 1);
          }
          lastFlashAt = state.flashAt;
          lastBody = body;
        }
        failures = 0;
        setWsConnected(true);
      } catch {
        if (isStale()) return;
        failures += 1;
        if (isDisconnected(failures)) setWsConnected(false);
      } finally {
        clearTimeout(timeout);
        if (!isStale()) nextPoll = setTimeout(poll, nextPollDelay(failures));
      }
    }

    // O navegador desacelera abas ocultas; ao voltar, atualiza na hora.
    const onVisible = () => {
      if (document.visibilityState === "visible") poll();
    };

    refreshRef.current = poll;
    document.addEventListener("visibilitychange", onVisible);
    poll();

    return () => {
      stopped = true;
      refreshRef.current = () => {};
      document.removeEventListener("visibilitychange", onVisible);
      clearTimeout(nextPoll);
      current?.abort();
      setWsConnected(false);
    };
  }, [roomId, applyRoomState, setWsConnected]);

  // Auto-advance: o controller detecta o countdown ativo chegando a zero e
  // dispara a troca no servidor (sem processo persistente no backend).
  const firedRef = useRef<string | null>(null);
  useEffect(() => {
    if (clientType !== "controller") return;
    const interval = setInterval(() => {
      const { timers, activeTimerId } = useTimerStore.getState();
      const active = timers.find((t) => t.id === activeTimerId);
      if (
        !active ||
        active.type !== "countdown" ||
        !active.autoAdvance ||
        active.status !== "running" ||
        active.startedAt == null
      ) {
        return;
      }
      const remainingMs =
        active.duration * 1000 -
        (active.elapsedMs + (Date.now() - active.startedAt));
      if (remainingMs <= 0 && firedRef.current !== active.id) {
        firedRef.current = active.id;
        sendCommand({ type: "timer:autoadvance", timerId: active.id });
      } else if (remainingMs > 0) {
        if (firedRef.current === active.id) firedRef.current = null;
      }
    }, 500);
    return () => clearInterval(interval);
  }, [clientType, sendCommand]);

  return { sendCommand, flashPulse };
}

export function useActiveTimer(): TimerState | null {
  return useTimerStore(selectActiveTimer);
}
