import { NextRequest, NextResponse } from "next/server";
import { getRoom } from "@/features/timer/lib/rooms";
import { buildRoomStatePayload } from "@/features/timer/lib/room-payload";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

// Consultada a cada segundo por cada tela aberta: as leituras vão em paralelo.
export async function GET(_req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const [room, state] = await Promise.all([
      getRoom(id),
      buildRoomStatePayload(id),
    ]);
    if (!room) {
      return NextResponse.json(
        { error: "Sala não encontrada" },
        { status: 404 },
      );
    }
    return NextResponse.json(state, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
