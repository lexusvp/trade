import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChartCandlestick } from "lucide-react";
import { SiteHeader } from "../../../site-header";
import { readAccess } from "@/lib/server-access";
import { collectionSymbols, displayTime } from "@/lib/collection";
import { readCollection } from "@/lib/collection-server";
import { lastTrade } from "@/lib/last-trade";

export const metadata = { title: "Market source — Trade Analysis" };

export default async function SourcePage({params}: {params: Promise<{symbol:string}>}) {
  const {symbol: slug} = await params;
  const symbol = collectionSymbols.find(s => s.toLowerCase() === slug);
  if (!symbol) notFound();
  const crypto = symbol === "BTCUSD" || symbol === "ETHUSD";
  const [access, snapshot, trade] = await Promise.all([
    readAccess(), readCollection().catch(() => null),
    crypto ? lastTrade(symbol).catch(() => null) : null,
  ]);
  const row = snapshot?.series.find(s => s.symbol === symbol);
  const quote = row?.observation;
  const attempt = row?.lastAttempt;
  const base = symbol.slice(0,-3);
  return <>
    <SiteHeader current="/research" access={access}/>
    <main className="feed-layout" id="main">
      <div className="feed-rail">
        <Link className="inline-flex items-center gap-2 py-3" href={"/market/collection#"+symbol}>
          <ArrowLeft size={16}/> Market feed
        </Link>
        <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-[var(--green)]">Market source</p>
        <h1>{base} / USD</h1>
      </div>
      <div className="feed-stream">
        <section aria-label="Saved observation">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Saved observation</h2>
            <Link href={"/evidence/"+slug} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--green)] px-4 py-3 text-white">
              <ChartCandlestick size={18} aria-hidden="true"/> View chart
              <span className="sr-only">for {base} / USD</span>
            </Link>
          </header>
          {row ? <>
            <p className="mt-1 text-sm text-[var(--muted)]">{quote?.provider ?? row.provider} · {row.kind}</p>
            {quote ? <>
              <div className="my-5 rounded-xl bg-[#edf5ef] p-5 text-[#234833]">
                <p className="break-all text-3xl font-semibold tabular-nums">{quote.value}</p>
                <p>{row.unit}</p>
              </div>
              <p>Observed <time dateTime={quote.observedAt}>{displayTime(quote.observedAt)}</time></p>
              {quote.retrievedAt && <p>Saved from retrieval at <time dateTime={quote.retrievedAt}>{displayTime(quote.retrievedAt)}</time></p>}
            </> : <p className="my-4">No observation saved for this pair yet.</p>}
            {attempt && <p className="mt-4 border-t pt-4 text-sm">Last collection attempt · {attempt.status} · <time dateTime={attempt.retrievedAt}>{displayTime(attempt.retrievedAt)}</time></p>}
          </> : <p>{snapshot ? "No collection record for this pair yet." : "Collection storage is unavailable."}</p>}
        </section>
        {crypto && <section aria-label="Latest trade">
          <h2 className="text-xl font-semibold">Latest trade · Binance.US</h2>
          <p className="my-3 text-sm text-[var(--muted)]">Fetched separately when you open this page. The price may differ from the saved observation.</p>
          {trade ? <dl className="divide-y">
            {[["Price", trade.price+" USD"], ["Quantity",trade.qty+" "+base],
              ["Trade time", displayTime(new Date(trade.time).toISOString())], ["Trade ID",String(trade.id)]].map(([name,value]) =>
              <div className="flex flex-wrap justify-between gap-2 py-3" key={name}><dt>{name}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>)}
          </dl> : <p>Latest trade unavailable.</p>}
        </section>}
      </div>
    </main>
  </>;
}
