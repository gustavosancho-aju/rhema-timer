function pad(n: number, size = 2): string {
  const s = Math.floor(Math.abs(n)).toString();
  return s.length >= size ? s : "0".repeat(size - s.length) + s;
}

export function formatTime(totalSeconds: number): string {
  // Arredonda para baixo também no negativo: 00:00 vai direto para -00:01.
  const whole = Math.floor(totalSeconds);
  const sign = whole < 0 ? "-" : "";
  const abs = Math.abs(whole);
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = Math.floor(abs % 60);
  if (h > 0) return `${sign}${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${sign}${pad(m)}:${pad(s)}`;
}

export function parseTime(input: string): number {
  const parts = input.trim().split(":").map((p) => parseInt(p, 10));
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 1) return parts[0];
  return 0;
}

export function formatClock(d: Date = new Date()): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
