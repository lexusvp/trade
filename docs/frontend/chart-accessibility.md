# Pair charts and accessible research workflows

[Open the chart hub](https://trade-analysis-dev.thekeithhopkins.com/evidence) · [Market feed](https://trade-analysis-dev.thekeithhopkins.com/market/collection) · [Frontend review](https://github.com/vitrixLab/trade/pull/88)

## Placement and purpose

| Surface | What belongs here | Review criterion |
| --- | --- | --- |
| [Pair charts](../../frontend/app/evidence/page.tsx) | One active chart, explicit pair selection, optional reading guide and link to pair details. BTC/USD is the default. | Changing a selection only loads the pair after Show. A shared URL restores the pair. |
| [Instrument details](../../frontend/app/evidence/%5Bsymbol%5D/page.tsx) | Interactive chart alongside the independently sourced quote, when available. | Preserve symbol and distinguish the market chart from a synthetic sample. |
| [Collection feed](../../frontend/app/market/collection/feed.tsx) | Saved value, observation time, source and a chart link per supported instrument. | A reader can scan the feed without navigating multiple canvases or starting a price request per post. |
| [Source record](../../frontend/app/market/source/%5Bsymbol%5D/page.tsx) | Readable provider, date, unit and value with a chart link. | A delayed observation or a reference rate stays distinguishable from a recent trade. |
| [Plan review](../../frontend/app/workspace/plan-queue.tsx) | Keep dated evidence next to its decision. Link out for market context. | Never replace a reviewed observation with the current market or imply a single quote is a candle. |
| [Portfolio](../../frontend/app/dashboard/dashboard-view.tsx) | Keep known holdings and missing valuations explicit. | Defer performance charts until a dated, currency-consistent valuation series exists. |
| [Overview](../../frontend/app/page.tsx), account, login and API tester | Preserve the existing landing page and task-focused controls. | No background chart downloads for unrelated tasks. |

## Reading paths

**Learning the chart.** Choose a pair, press Show, and open How to read a chart. On crypto, select Line to follow closing prices. Switch to Candlesticks and compare open and close to identify direction without relying on red or green. Read the high and low for the range. A bar can change until its interval ends.

**Keyboard and screen reader use.** On the [native crypto chart](../../frontend/app/evidence/%5Bsymbol%5D/price-chart.tsx), focus the plot and use Left or Right for one bar, Home for the oldest loaded bar and End for the latest. Keyboard selection announces time, prices and volume. Data table replaces the canvas with a scrollable table. Press Pause updates to keep the current snapshot steady. Resume updates requests fresh bars. Changing the interval or pair loads a new series and restarts updates.

**Quantitative inspection.** Compare identical symbols, sources, intervals and UTC boundaries. The [history endpoint](../../frontend/app/api/market/candles/route.ts) requests up to 240 Binance.US bars at 5m, 15m, 1h, 4h or 1d. The table lists the most recent bar first. Volume is in base asset units. Inspect gaps before comparing returns. The client refreshes once a minute while enabled. This view does not establish a complete historical dataset or a reproducible backtest.

**Gold and currency.** The [embedded charts](../../frontend/app/evidence/%5Bsymbol%5D/forex-chart.tsx) use OANDA through TradingView. A first-party saved-price link precedes each frame. The saved observation can differ in timestamp, provider and methodology. It cannot substitute for an accessible table of the chart’s historical bars.

## Follow-up checks

- [ ] Test keyboard entry and exit from the embedded charts and verify the native controls with NVDA and VoiceOver. Record browser, device, user task and observed barriers.
- [ ] Test touch zoom, 200% text enlargement, high contrast and reduced motion with both new and experienced users.
- [ ] Evaluate accessible gold and EUR/USD historical data before offering equivalent tables or exports. Verify licensing, timestamps, gaps and volume units.
- [ ] For research comparisons, consider synchronized time windows and a timestamped export carrying provider, symbol, interval, timezone and incomplete-bar status. Keep these opt-in.

[Browser checks](../../frontend/e2e/pair-hub.spec.ts) cover selected interaction paths. Automated checks alone cannot establish access for all assistive technologies.

AI disclosure · OpenAI Codex · GPT-6 · Frontend implementation and accessibility planning · 17 December 2026 UTC+8
