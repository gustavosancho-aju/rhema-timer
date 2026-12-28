"use client";

import { useLayoutEffect, useRef } from "react";
import { largestFittingSize } from "@/features/timer/lib/fit-font-size";

const MIN_FONT_SIZE = 16;

/** Text at the largest size that fits its container without splitting words. */
export function FitText({
  text,
  color,
  animation,
}: {
  text: string;
  color: string;
  animation?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const el = textRef.current;
    if (!box || !el) return;
    let stopped = false;

    function fit() {
      if (stopped || !box || !el) return;
      // Measure with whole words; only split one if even the minimum overflows.
      el.style.overflowWrap = "normal";
      const fits = (size: number) => {
        el.style.fontSize = `${size}px`;
        return (
          el.scrollWidth <= box.clientWidth &&
          el.offsetHeight <= box.clientHeight
        );
      };
      const size = largestFittingSize(MIN_FONT_SIZE, box.clientHeight, fits);
      el.style.fontSize = `${size}px`;
      el.style.overflowWrap = "anywhere";
    }

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    // The web font may arrive after the first measurement and be wider.
    document.fonts?.ready.then(fit);

    return () => {
      stopped = true;
      observer.disconnect();
    };
  }, [text]);

  return (
    <div
      ref={boxRef}
      style={{
        flex: 1,
        minHeight: 0,
        width: "100%",
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        animation,
      }}
    >
      <div
        ref={textRef}
        style={{ width: "100%", lineHeight: 1.1, fontWeight: 600, color }}
      >
        {text}
      </div>
    </div>
  );
}
