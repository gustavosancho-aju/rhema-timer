import Image from "next/image";
import { Serif } from "./primitives";

// Logos da CN e do ministério Alcance, sempre lado a lado e no mesmo tamanho.
const LOGOS = [
  { src: "/logos/cn.png", alt: "CN" },
  { src: "/logos/alcance.png", alt: "Ministério Alcance" },
] as const;

export function BrandLogos({ size }: { size: number }) {
  return (
    <span className="inline-flex items-center gap-1.5" style={{ flexShrink: 0 }}>
      {LOGOS.map((logo) => (
        <Image
          key={logo.src}
          src={logo.src}
          alt={logo.alt}
          width={size}
          height={size}
          style={{ width: size, height: size, borderRadius: "50%" }}
        />
      ))}
    </span>
  );
}

export function BrandName({ size }: { size: number }) {
  return (
    <span
      style={{
        fontSize: size,
        fontWeight: 700,
        letterSpacing: "-0.01em",
        whiteSpace: "nowrap",
      }}
    >
      Alcance <Serif style={{ color: "var(--luxo-gold)", fontWeight: 400 }}>CN</Serif>
    </span>
  );
}
