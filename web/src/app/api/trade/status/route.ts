import { NextRequest, NextResponse } from "next/server";
import { loadEnv } from "@/lib/env";
import { buildSnapshot } from "@/lib/metaapi";

export async function GET(request: NextRequest) {
  try {
    const env = loadEnv();
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol") ?? env.DEFAULT_SYMBOL;
    const timeframe = searchParams.get("timeframe") ?? env.DEFAULT_TIMEFRAME;

    const snapshot = await buildSnapshot(symbol, timeframe, 60);

    return NextResponse.json({ snapshot, generatedAt: new Date().toISOString() });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message ?? "Unexpected error" },
      { status: 500 }
    );
  }
}
