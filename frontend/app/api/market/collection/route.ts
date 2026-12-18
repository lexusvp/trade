import { readCollection } from "@/lib/collection-server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    return NextResponse.json(await readCollection(), { headers });
  } catch {
    return NextResponse.json({ error: "Collection storage unavailable" }, { status: 503, headers });
  }
}
