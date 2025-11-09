import { NextRequest, NextResponse } from "next/server";
import { runTradingCycle } from "@/lib/trading-engine";
import { loadEnv } from "@/lib/env";

export async function GET(request: NextRequest) {
  try {
    const env = loadEnv();
    const { searchParams } = new URL(request.url);
    const dryRun = searchParams.get("dryRun") === "true";
    const symbol = searchParams.get("symbol") ?? env.DEFAULT_SYMBOL;
    const timeframe = searchParams.get("timeframe") ?? env.DEFAULT_TIMEFRAME;

    const result = await runTradingCycle({
      symbol,
      timeframe,
      skipExecution: dryRun,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message ?? "Unexpected error" },
      { status: 500 }
    );
  }
}
