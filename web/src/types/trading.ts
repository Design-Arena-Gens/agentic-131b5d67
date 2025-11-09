export type TradeAction = "buy" | "sell" | "hold";

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface PositionSummary {
  id: string;
  symbol: string;
  action: "buy" | "sell";
  volume: number;
  openPrice: number;
  profit: number;
  stopLoss?: number;
  takeProfit?: number;
}

export interface RiskParameters {
  maxRiskPerTradePercent: number;
  maxDailyDrawdownPercent: number;
  maxConcurrentPositions: number;
}

export interface MarketSnapshot {
  symbol: string;
  timeframe: string;
  candles: Candle[];
  positions: PositionSummary[];
  equity: number;
  balance: number;
  marginLevel?: number;
}

export interface TradingSignal {
  symbol: string;
  timeframe: string;
  action: TradeAction;
  confidence: number;
  lotSize: number;
  entryPrice?: number;
  stopLossPrice?: number;
  takeProfitPrice?: number;
  stopLossPips?: number;
  takeProfitPips?: number;
  expectedHoldingPeriodMinutes?: number;
  rationale: string;
  riskNotes?: string;
}

export interface ExecutionResult {
  executed: boolean;
  ticketId?: string;
  error?: string;
  raw?: unknown;
}

export interface TradingEngineResponse {
  snapshot: MarketSnapshot;
  signal: TradingSignal;
  execution: ExecutionResult;
  generatedAt: string;
}
