import { NextRequest, NextResponse } from "next/server";
import { updateTimer } from "@/features/timer/lib/timers";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { ids: string[] };
    if (!Array.isArray(body.ids)) {
      return NextResponse.json({ error: "ids array required" }, { status: 400 });
    }
    await Promise.all(
      body.ids.map((timerId, idx) => updateTimer(timerId, { order: idx })),
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
