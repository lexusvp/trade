"""Paper BTC/USD scenario for PythonAnywhere 2. Generation requires --generate."""

import argparse
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
import sys

from dotenv import dotenv_values

# Isolated Python (-I) omits the application directory from sys.path.
if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).resolve().parent))


def scenario():
    entry, quantity, fee = Decimal("45000"), Decimal("0.01"), Decimal("0.001")
    closes = [44980, 45000, 45180, 45200, 45100]
    lines = [
        "SIMULATION | BTC/USD | Paper long | No live quotes or orders",
        "One-minute closes (USD): " + " -> ".join(map(str, closes)),
        "Entry at second close: 0.01 BTC at $45,000. Resistance: $45,150.",
        "Fee: 0.10% on each fill. Exact fills assumed. No slippage or funding.",
        "Hypothetical exits | gross P&L | net P&L after both fees",
    ]
    for label, price in [("Last close", closes[-1]), ("Stop", 44500), ("Target", 46000)]:
        gross = (price - entry) * quantity
        net = gross - (entry + price) * quantity * fee
        cents = net.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        lines.append(f"{label} at ${price:,} | {gross:+.2f} USD | {cents:+.2f} USD")
    return "\n".join(lines)


def generate(config):
    from app.ai.openrouter import OpenRouterClient
    from app.ai.research import MemoOutput, build_memo_messages, parse_json_object
    from app.schemas.ai_research import ResearchMemoRequest

    key = config.get("OPENROUTER_API_KEY") or ""
    model = (config.get("AI_MODEL") or "").strip()
    if not key.strip() or not model or config.get("AI_PROVIDER") != "openrouter":
        raise ValueError("missing provider settings")
    request = ResearchMemoRequest(
        instrument_id="BTCUSD",
        market_context=scenario(),
        research_question=(
            "In this fictional paper trade, what does the move back below resistance "
            "suggest? Explain how fees affect the apparent profit. Compare a reclaim, "
            "consolidation and failed breakout. What would invalidate each hypothesis? "
            "Use only the supplied simulation. Do not invent news, volume or probabilities."
        ),
    )
    with OpenRouterClient(api_key=key, model=model, base_url="https://openrouter.ai/api/v1",
                          max_retries=0, max_tokens=1024, timeout=60) as client:
        result = client.complete(build_memo_messages(request))
    memo = MemoOutput.model_validate(parse_json_object(result.content))
    return result.model, memo


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generate", action="store_true", help="one potentially billable OpenRouter request")
    args = parser.parse_args(argv)
    print(scenario(), flush=True)
    if not args.generate:
        return 0
    try:
        from app.ai.openrouter import AIProviderError
        config = dotenv_values(Path.home() / "trade-data/.env", interpolate=False)
        model, memo = generate(config)
    except (ValueError, OSError, ImportError):
        return "Check backend dependencies, private settings and provider response format."
    except AIProviderError:
        # Never print credential-bearing exceptions or raw completion payloads.
        return "OpenRouter generation failed. Check pa_openrouter.py and provider access."
    print("\nAI hypothesis | Human review required |", model)
    for title, value in [("Summary", memo.executive_summary), ("Bull", memo.bull_case),
                         ("Base", memo.base_case), ("Bear", memo.bear_case),
                         ("Confidence", memo.confidence)]:
        print(f"\n{title}: {value}")
    print("\nInvalidation conditions:")
    for item in memo.invalidation_conditions:
        print("-", item)
    return 0


if __name__ == "__main__":
    sys.exit(main())
