"use client";

import { useEffect, useRef, useState } from "react";
import { BrasiliaClock } from "@/features/timer/components/brasilia-clock";
import { FitText } from "@/features/timer/components/fit-text";
import { useRealtimeTimer } from "@/features/timer/hooks/use-realtime-timer";
import { useTimerTick } from "@/features/timer/hooks/use-timer";
import { useTimerStore } from "@/features/timer/store/timer-store";
import { playChime } from "@/features/timer/lib/chime";
import { isCued } from "@/features/timer/lib/timer-status";
import { Serif } from "@/shared/components/ui/primitives";

export default function ViewerClient({
  roomId,
  roomName,
}: {
  roomId: string;
  roomName?: string;
}) {
  const { flashPulse } = useRealtimeTimer(roomId, "viewer");
  const timers = useTimerStore((s) => s.timers);
  const activeTimerId = useTimerStore((s) => s.activeTimerId);
  const blackout = useTimerStore((s) => s.blackout);
  const focusMode = useTimerStore((s) => s.focusMode);
  const alert = useTimerStore((s) => s.alert);
  const currentMessage = useTimerStore((s) => s.currentMessage);
  const wsConnected = useTimerStore((s) => s.wsConnected);
  const active = timers.find((t) => t.id === activeTimerId) ?? null;
  const tick = useTimerTick(active);
  const [flashing, setFlashing] = useState(false);
  const lastChimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (flashPulse === 0) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setFlashing(true);
    });
    const t = setTimeout(() => setFlashing(false), 450);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [flashPulse]);

  useEffect(() => {
    if (!active || active.type !== "countdown") return;
    if (active.status !== "running") {
      lastChimeRef.current = null;
      return;
    }
    const r = Math.ceil(tick.remaining);
    if (r === 60 && lastChimeRef.current !== 60) {
      playChime(600);
      lastChimeRef.current = 60;
    } else if (r === 10 && lastChimeRef.current !== 10) {
      playChime(800);
      lastChimeRef.current = 10;
    } else if (r === 0 && lastChimeRef.current !== 0) {
      playChime(1000, 250);
      lastChimeRef.current = 0;
    }
  }, [tick.remaining, active]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onDbl = () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      }
    };
    document.addEventListener("dblclick", onDbl);
    return () => document.removeEventListener("dblclick", onDbl);
  }, []);

  const isCountdown = active?.type === "countdown";
  const remaining = tick.remaining;
  const elapsed = tick.elapsed;
  const duration = active?.duration ?? 0;

  const pct =
    isCountdown && duration > 0
      ? Math.max(0, Math.min(100, (elapsed / duration) * 100))
      : 0;

  const wrapLevel = !isCountdown
    ? 0
    : remaining <= 0
      ? 3
      : remaining <= 10
        ? 3
        : remaining <= 60
          ? 2
          : remaining <= 300
            ? 1
            : 0;

  // Tempo esgotado: vermelho neon fixo. Só pisca se a equipe ligar o alerta.
  const timeUp = isCountdown && remaining <= 0;
  const alertAnimation = alert ? "rh-alert 1s ease-in-out infinite" : undefined;

  const timerColor = timeUp
    ? "#ff1f3d"
    : wrapLevel >= 3
      ? "#ff6b6b"
      : wrapLevel === 2
        ? "#fbbf24"
        : "var(--fg-1)";

  const wrapGlow =
    wrapLevel >= 3
      ? "radial-gradient(900px 500px at 50% 50%, rgba(255,107,107,0.10), transparent 70%)"
      : wrapLevel === 2
        ? "radial-gradient(900px 500px at 50% 50%, rgba(251,191,36,0.08), transparent 70%)"
        : wrapLevel === 1
          ? "radial-gradient(900px 500px at 50% 50%, rgba(176,240,240,0.06), transparent 70%)"
          : "transparent";

  if (blackout) {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "#000",
          zIndex: 100,
        }}
      >
        <span
          style={{
            position: "fixed",
            top: 12,
            right: 16,
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: wsConnected ? "#2E6A7A" : "#ef4444",
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={flashing ? "animate-flash" : undefined}
      style={{
        position: "fixed",
        inset: 0,
        background: "#000",
        color: "var(--fg-1)",
        fontFamily: "var(--font-sans)",
        overflow: "hidden",
        userSelect: "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
      }}
    >
      <style jsx global>{`
        @keyframes flashAnim {
          0%, 100% { background-color: #000; }
          30%, 70% { background-color: #fbbf24; }
        }
        @keyframes rh-alert {
          0%, 45%, 100% { opacity: 1; }
          55%, 90% { opacity: 0.08; }
        }
        .animate-flash { animation: flashAnim 0.45s ease-in-out; }
      `}</style>

      {/* Wrap-up ambient glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: wrapGlow,
          transition: "background 400ms",
          pointerEvents: "none",
        }}
      />

      {/* Top label */}
      {!focusMode && (
        <div
          style={{
            position: "absolute",
            top: 40,
            left: 0,
            right: 0,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 12,
              color: "rgba(240,250,250,0.4)",
              letterSpacing: "0.24em",
              textTransform: "uppercase",
            }}
          >
            {roomName ?? "Sessão"}
          </div>
        </div>
      )}

      {/* WS status */}
      <div
        className="flex items-center gap-2"
        style={{
          position: "absolute",
          top: 24,
          right: 24,
          fontSize: 10,
          color: "rgba(240,250,250,0.3)",
          fontFamily: "var(--font-mono)",
          letterSpacing: "0.1em",
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: wsConnected ? "#2E6A7A" : "#ef4444",
            boxShadow: wsConnected ? "0 0 4px #2E6A7A" : "none",
          }}
        />
        {wsConnected ? "conectado" : "reconectando"}
      </div>

      {/* Single column, so nothing overlaps on any screen size. */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          // In Focus Mode the text fills all the height above the clock.
          height: focusMode && currentMessage ? "100%" : undefined,
          padding: "56px 4vw 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "3vh",
          textAlign: "center",
        }}
      >
        {focusMode ? (
          currentMessage ? (
            <FitText
              text={currentMessage.text}
              color={
                currentMessage.color === "red"
                  ? "#ffcaca"
                  : currentMessage.color === "green"
                    ? "var(--luxo-aqua)"
                    : "var(--fg-1)"
              }
              animation={alertAnimation}
            />
          ) : (
            <div
              style={{
                color: "var(--fg-4)",
                fontSize: 24,
                animation: alertAnimation,
              }}
            >
              Focus mode
            </div>
          )
        ) : active ? (
          <div>
            <div
              style={{
                // "-10:00" e "01:00:00" são mais largos: reduz para caber na tela.
                fontSize: `min(${Math.min(24, 150 / tick.displayTime.length)}vw, 43vh)`,
                whiteSpace: "nowrap",
                fontFamily: "var(--font-mono)",
                fontWeight: 500,
                color: timerColor,
                letterSpacing: "-0.04em",
                lineHeight: 0.9,
                fontVariantNumeric: "tabular-nums",
                textShadow: timeUp
                  ? "0 0 0.03em rgba(255,120,135,0.9), 0 0 0.12em rgba(255,31,61,0.85), 0 0 0.35em rgba(255,31,61,0.55)"
                  : wrapLevel >= 3
                    ? "0 0 80px rgba(255,107,107,0.3)"
                    : wrapLevel === 2
                      ? "0 0 60px rgba(251,191,36,0.25)"
                      : "none",
                opacity:
                  active.status === "paused" && !isCued(active) ? 0.4 : 1,
                animation: alertAnimation,
              }}
            >
              {tick.displayTime}
            </div>
            {active.title && (
              <div
                style={{
                  marginTop: "2vh",
                  fontSize: "min(2.6vw, 5vh)",
                  fontWeight: 500,
                  letterSpacing: "-0.01em",
                  color: "var(--fg-1)",
                }}
              >
                {active.title}
              </div>
            )}
            {active.presenter && (
              <div
                style={{
                  marginTop: "1vh",
                  fontSize: "min(1.4vw, 3vh)",
                  color: "rgba(240,250,250,0.5)",
                }}
              >
                <Serif style={{ color: "var(--luxo-gold)" }}>
                  {active.presenter}
                </Serif>
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              color: "var(--fg-4)",
              fontSize: 48,
              animation: alertAnimation,
            }}
          >
            Aguardando…
          </div>
        )}

        {/* Progress bar */}
        {active && isCountdown && !focusMode && (
          <div
            style={{
              width: "100%",
              height: 4,
              borderRadius: 2,
              background: "rgba(176,240,240,0.08)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                background:
                  "linear-gradient(90deg, #2E6A7A, #8FD8DC 60%, #ff6b6b)",
                transition: "width 250ms linear",
              }}
            />
          </div>
        )}

        {/* Message sent to the stage */}
        {currentMessage && !focusMode && (
          <div
            style={{
              padding: "18px 40px",
              borderRadius: 16,
              background:
                currentMessage.color === "red"
                  ? "rgba(255,107,107,0.18)"
                  : currentMessage.color === "green"
                    ? "rgba(143,216,220,0.14)"
                    : "rgba(240,250,250,0.12)",
              border:
                currentMessage.color === "red"
                  ? "1px solid rgba(255,107,107,0.4)"
                  : currentMessage.color === "green"
                    ? "1px solid rgba(143,216,220,0.4)"
                    : "1px solid rgba(240,250,250,0.25)",
              boxShadow:
                currentMessage.color === "red"
                  ? "0 0 40px rgba(255,107,107,0.2)"
                  : currentMessage.color === "green"
                    ? "0 0 40px rgba(143,216,220,0.18)"
                    : "0 0 40px rgba(240,250,250,0.12)",
              fontSize: 28,
              fontWeight: 500,
              color:
                currentMessage.color === "red"
                  ? "#ffcaca"
                  : currentMessage.color === "green"
                    ? "var(--luxo-aqua)"
                    : "var(--fg-1)",
              letterSpacing: "-0.01em",
              maxWidth: "80%",
              overflowWrap: "anywhere",
            }}
          >
            {currentMessage.text}
          </div>
        )}

        <BrasiliaClock fontSize="max(20px, min(3vw, 5.5vh))" />
      </div>
    </div>
  );
}
