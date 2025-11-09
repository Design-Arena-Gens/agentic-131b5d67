# Gemini MT5 Autonomous Trader

A production-ready Next.js control plane for a hands-off forex trading bot powered by Google Gemini and MetaTrader 5 via MetaApi Cloud. The app analyses live market data, generates AI-backed trade signals with risk constraints, and can execute positions automatically on your linked MT5 account.

## Features

- 📈 **Autonomous cycle** – AI generates trade signals and can execute them on MT5 with stop-loss and take-profit levels.
- 🤖 **Gemini market intelligence** – Streaming price history, orders, and risk context feed into Gemini 1.5 Pro for decision-making.
- 🛡️ **Risk guardrails** – Enforces drawdown limits, max concurrent positions, and risk-per-trade before allowing execution.
- 🖥️ **Operations dashboard** – Web UI to monitor account metrics, open positions, and trigger dry-run or live trading cycles.
- ⏱️ **Scheduled automation** – Add a Vercel Cron Job (e.g. every 15 minutes) pointing at `/api/trade/auto` for unattended trading.

## Prerequisites

1. **MetaApi account** with an MT5 account connected. Collect:
   - `METAAPI_TOKEN`
   - `METAAPI_ACCOUNT_ID`
2. **Google Gemini API key** (`GEMINI_API_KEY`).
3. Node.js 18 or newer.

## Quick Start

```bash
cd web
cp .env.example .env
# edit .env with your MetaApi + Gemini credentials
npm install
npm run dev
```

Visit http://localhost:3000 to access the control panel.

## Environment Variables

| Name | Description |
| --- | --- |
| `GEMINI_API_KEY` | Google Gemini API key used for trading analysis. |
| `METAAPI_TOKEN` | MetaApi Cloud token for MT5 connectivity. |
| `METAAPI_ACCOUNT_ID` | MetaApi account identifier. |
| `METAAPI_SERVER` | Optional override if your account requires a specific server. |
| `DEFAULT_SYMBOL` | Symbol used when no symbol is supplied (default `EURUSD`). |
| `DEFAULT_TIMEFRAME` | Default timeframe for analysis (`M15`). |
| `MAX_RISK_PER_TRADE` | Default maximum percent of balance risked per trade (`1.0`). |
| `MAX_DAILY_DRAWDOWN` | Max drawdown percentage before halting trading (`3.0`). |
| `MAX_CONCURRENT_POSITIONS` | Limit of simultaneous positions (`3`). |

## Deployment (Vercel)

```bash
npm run build
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-131b5d67
```

Ensure the environment variables above are configured in the Vercel dashboard or provided during deployment.

## API Endpoints

- `POST /api/trade/execute` – Run analysis and optional execution. Body accepts `symbol`, `timeframe`, `dryRun`, and `risk` overrides.
- `GET /api/trade/status` – Returns current account snapshot including open positions.
- `GET /api/trade/auto` – Intended for cron automation; triggers the full trading cycle.

## Disclaimer

This project is provided for educational purposes. Real-market trading is risky. Thoroughly back-test and paper trade before enabling live execution, and ensure all compliance obligations are met.
