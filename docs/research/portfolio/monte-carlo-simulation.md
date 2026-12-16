# Portfolio integration Monte Carlo simulation

**Purpose:** exercise the proposed research-integration sequence with controlled synthetic scenarios before committing to historical-data studies or product experiments.

## Execution order

1. **P0 — Evidence and data integrity.** Inject look-ahead leakage, duplicate observations, stale observations, missing observations and survivorship filtering. The admission gate must reject every corrupted fixture and admit the clean point-in-time fixture.
2. **P1 — Architecture and risk controls.** Apply deterministic gates for data integrity, human review, leverage and drawdown. Unsafe scenarios must be blocked before strategy evaluation.
3. **P2 — Empirical strategy validation.** Generate synthetic return paths, deduct a simple annualized cost assumption, and summarize net return and drawdown distributions. This demonstrates a simulation harness; it does not perform empirical validation.
4. **P3 — Product differentiation and customer value.** Simulate a balanced two-arm experiment with explicit hypothetical task-completion, trust and conversion rates plus guardrails. The allocation reports exact group sizes. An odd extra user joins the variant group. This is a design exercise, not customer evidence.

The order is intentional: later-stage outputs must not be used to bypass earlier evidence or risk gates.

## Run

From the repository root with Python 3.11+ (standard library only):

```sh
python -m tools.research_portfolio_simulation --seed 20261216 --paths 2000 --observations 252 --users 4000 > portfolio-simulation.json
python -m unittest discover -s tests -p "test_research_portfolio_simulation.py" -v
```

The seed makes a run reproducible. The output includes configuration, stage results, gate outcomes and explicit evidence boundaries. Change one parameter at a time and preserve the exact command, seed and output when comparing runs.

## Interpretation and limits

- All generated observations, fault injections, returns and product metrics are synthetic.
- The return generator assumes constant drift and volatility with Gaussian daily shocks. It omits regimes, jumps, serial dependence, market impact, capacity, borrow, taxes, financing, corporate actions and instrument-specific mechanics.
- The cost parameter is a simplified annualized drag, not a calibrated transaction-cost model.
- The product experiment uses assumed response rates. It does not estimate treatment effects, statistical power or real customer behavior.
- The integrity checks validate known injected fixtures; they do not establish completeness or quality of any external data source.
- No result is a forecast, investment recommendation, strategy approval, production risk configuration, deployment authorization or customer-benefit claim.

## Required next evidence before real validation

- Admit a versioned, licensed, point-in-time dataset with source, event time, availability time, retrieval time, timezone, revision history and instrument lifecycle.
- Reconcile corporate actions, delistings, contract rolls, missingness, duplicates and stale values.
- Define chronological train/validation/test windows and a frozen benchmark before parameter selection.
- Model commissions, spread, slippage, market impact, borrow, financing, taxes and capacity using instrument- and venue-specific evidence.
- Run walk-forward and regime/stress analysis; report net performance, drawdown, tail loss, turnover, exposure and uncertainty.
- For customer tests, obtain privacy/product approval, pre-register primary metrics and guardrails, calculate power, randomize eligible users and report confidence intervals and adverse outcomes.

## Repository context

This is a standalone research tool. It does not modify the existing futures simulator, BSM implementation, API, frontend, account data or order workflow. It is intended to become a reproducible portfolio-level validation fixture under the planning work in [issue #77](https://github.com/vitrixLab/trade/issues/77).

---

## AI transparency and provenance

```yaml
AI-Assisted: yes
AI-System: ChatGPT (GPT-6)
AI-Role: simulation design, synthetic scenario implementation, tests, and documentation
Human-Directed: yes
Human-Reviewed: pending
Generated: 2026-12-16
Repository: vitrixLab/trade
Branch: research/portfolio-monte-carlo-simulation
Source-Context: issue-77 execution order; repository README and docs/futures-simulation.md
Data-Provenance: synthetic-generated; no external market or customer data
Execution-Status: code and tests proposed on a feature branch; CI not yet verified
Approval-Status: research-only; no strategy, production, deployment, or customer-value approval
```
