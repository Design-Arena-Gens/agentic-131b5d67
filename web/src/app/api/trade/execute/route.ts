import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { runTradingCycle } from "@/lib/trading-engine";
import { loadEnv } from "@/lib/env";
import type { RiskParameters } from "@/types/trading";

const requestSchema = z.object({
  symbol: z.string().min(3).optional(),
  timeframe: z.string().min(2).optional(),
  dryRun: z.boolean().optional(),
  risk: z
    .object({
      maxRiskPerTradePercent: z.number().min(0.1).max(10).optional(),
      maxDailyDrawdownPercent: z.number().min(0.5).max(20).optional(),
      maxConcurrentPositions: z.number().int().min(1).max(20).optional(),
    })
    .optional(),
});

export async function POST(request: NextRequest) {
  try {
    const env = loadEnv();
    const payload = await request.json().catch(() => ({}));
    const parsed = requestSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { symbol, timeframe, dryRun, risk } = parsed.data;

    const result = await runTradingCycle({
      symbol: symbol ?? env.DEFAULT_SYMBOL,
      timeframe: timeframe ?? env.DEFAULT_TIMEFRAME,
      riskOverrides: risk as Partial<RiskParameters> | undefined,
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
