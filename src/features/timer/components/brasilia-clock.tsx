"use client";

import type { CSSProperties } from "react";
import { useBrasiliaTime } from "@/features/timer/hooks/use-brasilia-time";

/** Horário de Brasília. O rótulo acompanha o tamanho de `fontSize`. */
export function BrasiliaClock({
  fontSize = 20,
  style,
}: {
  fontSize?: CSSProperties["fontSize"];
  style?: CSSProperties;
}) {
  const time = useBrasiliaTime();
  return (
    <div style={{ fontSize, lineHeight: 1.2, ...style }}>
      <span
        style={{ fontSize: "max(11px, 0.5em)", color: "var(--fg-3)", marginRight: "0.8em" }}
      >
        Horário de Brasília
      </span>
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontWeight: 500,
          fontVariantNumeric: "tabular-nums",
          color: "var(--fg-1)",
        }}
      >
        {time ?? "--:--:--"}
      </span>
    </div>
  );
}
