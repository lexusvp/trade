"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";

const collectionUrl = "/api/market/collection";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 8,
});

export function CollectionBrowser() {
  const { series, failed, loading, refresh } = useCollection();
  const saved = series?.filter(row => row.observation).length;
  return <>
    <div className="my-7 flex flex-wrap items-center gap-5 border-y border-[var(--line)] py-4">
      <p role="status" className="mr-auto font-semibold">
        {loading ? "Reading storage…" : failed ? "Storage unavailable. " + (series?.length ? "Showing the previous snapshot." : "Try refreshing.") :
          series?.length ? saved + " of " + series.length + " series with saved values" : "No observations collected yet."}
      </p>
      <button type="button" disabled={loading} onClick={refresh}
        className="inline-flex items-center gap-2 rounded-full bg-[var(--green)] px-5 py-3 text-white disabled:opacity-60">
        <RefreshCw size={16} aria-hidden="true" /> Refresh
      </button>
      <a href={collectionUrl} download="market-collection.json" className="py-3 underline underline-offset-4">Raw JSON</a>
    </div>
    <div className="grid gap-5 md:grid-cols-2">
      {series?.map(({symbol, observation, lastAttempt, provider, unit, kind, url}) => {
        const warning = lastAttempt?.status === "error" || lastAttempt?.status === "empty";
        return <article key={symbol} className="min-w-0 rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-7">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold">{symbol.slice(0,-3)} / USD</h2>
            <span className="rounded-full bg-[#e8efe6] px-3 py-1 text-sm text-[var(--green)]">{kind}</span>
          </header>
          <p className="mt-6 break-words text-3xl tabular-nums sm:text-4xl">{observation ? usd.format(Number(observation.value)) : "Unavailable"}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{unit}</p>
          {warning && <p className="mt-4 rounded-lg bg-[#fff1d5] p-3 text-sm">
            Latest retrieval {lastAttempt.status === "error" ? "failed" : "returned no data"}.{observation && " Showing the last saved value."}
          </p>}
          <dl className="mt-5 space-y-3 border-t border-[var(--line)] pt-4 text-sm">
            <div className="flex flex-wrap justify-between gap-2"><dt>Source</dt><dd><a className="underline underline-offset-4" href={url}>{provider}</a></dd></div>
            {observation && <div className="flex flex-wrap justify-between gap-2"><dt>Observed</dt><dd><time dateTime={observation.observedAt}>{displayTime(observation.observedAt)}</time></dd></div>}
            {lastAttempt && <div className="flex flex-wrap justify-between gap-2"><dt>Last attempt</dt><dd><time dateTime={lastAttempt.retrievedAt}>{displayTime(lastAttempt.retrievedAt)}</time></dd></div>}
          </dl>
        </article>;
      })}
    </div>
  </>;
}

type Series = {
  symbol: string;
  unit: string;
  provider: string;
  kind: string;
  url: string;
  observation: { value: string; observedAt: string } | null;
  lastAttempt: { status: string; retrievedAt: string } | null;
};

function displayTime(value: string) {
  return value.replace("T", " ").replace(/\.\d{3}Z$/, " UTC");
}

function useCollection() {
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [series, setSeries] = useState<Series[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function load() {
      setLoading(true);
      try {
        const response = await fetch(collectionUrl, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("Unavailable");
        const snapshot = await response.json();
        if (!controller.signal.aborted) {
          if (!Array.isArray(snapshot.series)) throw new Error("Invalid collection");
          setSeries(snapshot.series);
          setFailed(false);
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
        if (!controller.signal.aborted) timer = setTimeout(load, 60_000);
      }
    }
    void load();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [revision]);
  return { series, failed, loading, refresh: () => setRevision(n => n + 1) };
}

export function MarketCollection() {
  const { series, failed } = useCollection();

  return (
    <aside className="note-mat" aria-label="Saved market observations">
      <div className="source-note collection">
        <h2>Market data collection</h2>
        {failed && <p role="status">Collection storage is unavailable.</p>}
        {!failed && !series && <p>Loading observations…</p>}
        {series?.length === 0 && <p>No observations collected yet.</p>}
        {series?.map(row => {
          const quote = row.observation;
          const amount = quote && new Intl.NumberFormat("en-US", {
            style: "currency", currency: "USD", maximumFractionDigits: row.symbol === "EURUSD" ? 6 : 2,
          }).format(Number(quote.value));
          return (
            <div className="collection-series" key={row.symbol}>
              <div className="collection-value"><strong>{row.symbol.slice(0, -3)} / USD</strong>
                <span>{amount || "Unavailable"}{amount && row.symbol === "XAUUSD" && " / troy oz"}</span>
              </div>
              <small><a href={row.url}>{row.provider}</a> · {row.kind}</small>
              {quote && <small>{row.kind === "daily reference" ? "Rate date" : row.kind === "spot" ? "Provider update" : "Trade time"} · <time dateTime={quote.observedAt}>{displayTime(quote.observedAt)}</time></small>}
              {row.lastAttempt && ["empty", "error"].includes(row.lastAttempt.status) && (
                <small>Latest retrieval {row.lastAttempt.status === "empty" ? "was empty" : "failed"}. {quote && "Showing last saved value."}</small>
              )}
            </div>
          );
        })}
        <Link className="source-link" href="/market/collection">Collection data <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </aside>
  );
}
