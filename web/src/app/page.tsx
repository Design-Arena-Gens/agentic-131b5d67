"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { MarketSnapshot, TradingEngineResponse } from "@/types/trading";
import styles from "./page.module.css";

type TradeFormState = {
  symbol: string;
  timeframe: string;
  dryRun: boolean;
  maxRiskPerTradePercent: number;
  maxDailyDrawdownPercent: number;
  maxConcurrentPositions: number;
};

const INITIAL_FORM: TradeFormState = {
  symbol: "EURUSD",
  timeframe: "M15",
  dryRun: true,
  maxRiskPerTradePercent: 1,
  maxDailyDrawdownPercent: 3,
  maxConcurrentPositions: 3,
};

const timeframes = ["M1", "M5", "M15", "M30", "H1", "H4", "D1"];

export default function HomePage() {
  const [form, setForm] = useState<TradeFormState>(INITIAL_FORM);
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRun, setLastRun] = useState<TradingEngineResponse | null>(null);

  const loadStatus = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        symbol: form.symbol,
        timeframe: form.timeframe,
      });
      const response = await fetch(`/api/trade/status?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch status");
      }
      const data = await response.json();
      setSnapshot(data.snapshot as MarketSnapshot);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [form.symbol, form.timeframe]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const handleInputChange = (field: keyof TradeFormState, value: string | number | boolean) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleExecute = async () => {
    setIsExecuting(true);
    setError(null);
    try {
      const response = await fetch("/api/trade/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: form.symbol,
          timeframe: form.timeframe,
          dryRun: form.dryRun,
          risk: {
            maxRiskPerTradePercent: form.maxRiskPerTradePercent,
            maxDailyDrawdownPercent: form.maxDailyDrawdownPercent,
            maxConcurrentPositions: form.maxConcurrentPositions,
          },
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Failed to execute trade");
      }

      const data = (await response.json()) as TradingEngineResponse;
      setLastRun(data);
      setSnapshot(data.snapshot);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsExecuting(false);
    }
  };

  const pnl = useMemo(() => {
    if (!snapshot) return 0;
    return snapshot.positions.reduce((sum, position) => sum + (position.profit ?? 0), 0);
  }, [snapshot]);

  const renderPositions = () => {
    if (!snapshot || snapshot.positions.length === 0) {
      return <p className={styles.emptyState}>No open positions for {form.symbol}.</p>;
    }

    return (
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Ticket</th>
            <th>Side</th>
            <th>Volume</th>
            <th>Entry</th>
            <th>P/L</th>
            <th>SL</th>
            <th>TP</th>
          </tr>
        </thead>
        <tbody>
          {snapshot.positions.map((position) => (
            <tr key={position.id}>
              <td>{position.id}</td>
              <td className={styles[actionClass(position.action)]}>{position.action.toUpperCase()}</td>
              <td>{position.volume}</td>
              <td>{position.openPrice.toFixed(5)}</td>
              <td className={position.profit >= 0 ? styles.positive : styles.negative}>
                {position.profit.toFixed(2)}
              </td>
              <td>{position.stopLoss ? position.stopLoss.toFixed(5) : "-"}</td>
              <td>{position.takeProfit ? position.takeProfit.toFixed(5) : "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <div>
          <h1>Gemini MT5 Autonomous Trader</h1>
          <p>Fully hands-off AI trader that analyses, decides, and executes forex positions via MetaTrader 5.</p>
        </div>
        <button type="button" className={styles.refreshButton} onClick={() => void loadStatus()} disabled={isLoading}>
          {isLoading ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      {error && <div className={styles.error}>{error}</div>}

      <section className={styles.grid}>
        <article className={styles.card}>
          <h2>Account Snapshot</h2>
          {snapshot ? (
            <ul className={styles.metrics}>
              <li>
                <span>Balance</span>
                <strong>{snapshot.balance.toFixed(2)}</strong>
              </li>
              <li>
                <span>Equity</span>
                <strong>{snapshot.equity.toFixed(2)}</strong>
              </li>
              <li>
                <span>Margin Level</span>
                <strong>{snapshot.marginLevel ? `${snapshot.marginLevel.toFixed(2)}%` : "-"}</strong>
              </li>
              <li>
                <span>Open P/L</span>
                <strong className={pnl >= 0 ? styles.positive : styles.negative}>
                  {pnl.toFixed(2)}
                </strong>
              </li>
            </ul>
          ) : (
            <p className={styles.emptyState}>Loading account data...</p>
          )}
        </article>

        <article className={styles.card}>
          <h2>Trade Controls</h2>
          <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
            <div className={styles.fieldRow}>
              <label htmlFor="symbol">Symbol</label>
              <input
                id="symbol"
                value={form.symbol}
                onChange={(event) => handleInputChange("symbol", event.target.value.toUpperCase())}
              />
            </div>
            <div className={styles.fieldRow}>
              <label htmlFor="timeframe">Timeframe</label>
              <select
                id="timeframe"
                value={form.timeframe}
                onChange={(event) => handleInputChange("timeframe", event.target.value)}
              >
                {timeframes.map((tf) => (
                  <option key={tf} value={tf}>
                    {tf}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.fieldGroup}>
              <span>Risk Management</span>
              <div className={styles.gridTwo}>
                <label>
                  Max risk per trade (%)
                  <input
                    type="number"
                    min={0.1}
                    step={0.1}
                    value={form.maxRiskPerTradePercent}
                    onChange={(event) => handleInputChange("maxRiskPerTradePercent", Number(event.target.value))}
                  />
                </label>
                <label>
                  Max daily drawdown (%)
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={form.maxDailyDrawdownPercent}
                    onChange={(event) => handleInputChange("maxDailyDrawdownPercent", Number(event.target.value))}
                  />
                </label>
                <label>
                  Max concurrent positions
                  <input
                    type="number"
                    min={1}
                    value={form.maxConcurrentPositions}
                    onChange={(event) => handleInputChange("maxConcurrentPositions", Number(event.target.value))}
                  />
                </label>
                <label className={styles.checkbox}>
                  <input
                    type="checkbox"
                    checked={form.dryRun}
                    onChange={(event) => handleInputChange("dryRun", event.target.checked)}
                  />
                  Dry run (analysis only)
                </label>
              </div>
            </div>
            <button type="button" onClick={() => void handleExecute()} disabled={isExecuting} className={styles.executeButton}>
              {isExecuting ? "Running..." : form.dryRun ? "Run Analysis" : "Analyze & Trade"}
            </button>
          </form>
        </article>
      </section>

      <section className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2>Open Positions</h2>
          <span>{snapshot ? snapshot.positions.length : 0} active</span>
        </div>
        {renderPositions()}
      </section>

      {lastRun && (
        <section className={styles.card}>
          <div className={styles.sectionHeader}>
            <h2>Last Signal</h2>
            <span>{new Date(lastRun.generatedAt).toLocaleString()}</span>
          </div>
          <div className={styles.signalGrid}>
            <div>
              <span>Action</span>
              <strong className={styles[actionClass(lastRun.signal.action)]}>
                {lastRun.signal.action.toUpperCase()}
              </strong>
            </div>
            <div>
              <span>Confidence</span>
              <strong>{(lastRun.signal.confidence * 100).toFixed(1)}%</strong>
            </div>
            <div>
              <span>Lot Size</span>
              <strong>{lastRun.signal.lotSize.toFixed(2)}</strong>
            </div>
            <div>
              <span>Stop / Take Profit</span>
              <strong>
                {lastRun.signal.stopLossPips ?? "-"} / {lastRun.signal.takeProfitPips ?? "-"} pips
              </strong>
            </div>
            <div className={styles.rationale}>
              <span>Rationale</span>
              <p>{lastRun.signal.rationale}</p>
            </div>
            {lastRun.execution && (
              <div>
                <span>Execution</span>
                {lastRun.execution.executed ? (
                  <strong className={styles.positive}>Filled #{lastRun.execution.ticketId}</strong>
                ) : (
                  <strong className={styles.muted}>{lastRun.execution.error ?? "Skipped"}</strong>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

const actionClass = (action: string) => {
  switch (action) {
    case "buy":
      return "positive";
    case "sell":
      return "negative";
    default:
      return "muted";
  }
};
