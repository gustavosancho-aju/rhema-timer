"use client";

import { useTimerStore } from "@/features/timer/store/timer-store";

/** Liga e desliga o alerta: o Viewer pisca até alguém da equipe parar. */
export function AlertButton({
  sendCommand,
  height = 44,
}: {
  sendCommand: (p: Record<string, unknown>) => void;
  height?: number;
}) {
  const alert = useTimerStore((s) => s.alert);

  return (
    <button
      type="button"
      aria-pressed={alert}
      onClick={() => sendCommand({ type: "display:alert", active: !alert })}
      title={
        alert
          ? "O Viewer está piscando. Clique para parar"
          : "Faz o Viewer piscar até alguém parar"
      }
      style={{
        width: "100%",
        height,
        borderRadius: 12,
        background: alert ? "#dc2626" : "rgba(255,45,70,0.08)",
        border: `1px solid ${alert ? "#ff6b6b" : "rgba(255,45,70,0.4)"}`,
        color: alert ? "#fff" : "#ff8a96",
        fontSize: 14,
        fontWeight: 600,
        cursor: "pointer",
      }}
    >
      {alert ? "■ Parar de piscar" : "Piscar para alertar"}
    </button>
  );
}
