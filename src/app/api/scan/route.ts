import { NextResponse } from "next/server";
import { runMarketScan } from "@/lib/scan";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await runMarketScan();
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Scan failed unexpectedly";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
