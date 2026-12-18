"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, Download, FileText, Link2, Newspaper, RefreshCw } from "lucide-react";
import { collectionUrl, useCollection } from "../../market-collection";
import { displayTime, sourcePath, type Series } from "@/lib/collection";
import { chartPairs } from "@/lib/chart-data";
import { CollectionPlaceholders } from "./placeholders";
import styles from "./feed.module.css";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 8,
});
const storageKey = "trade:collection:bookmarks";
const icons: Record<string, string> = { XAUUSD: "Au", BTCUSD: "₿", ETHUSD: "Ξ", EURUSD: "€" };

function timestamp(row: Series) {
  return row.observation ? Date.parse(row.observation.observedAt) : -Infinity;
}

function Post({ row, saved, toggle }: { row: Series; saved: boolean; toggle: () => void }) {
  const { symbol, observation, lastAttempt, provider, unit, kind } = row;
  const [copy, setCopy] = useState("");
  const warning = lastAttempt?.status === "error" || lastAttempt?.status === "empty";
  async function share() {
    const href = new URL(window.location.href);
    href.hash = symbol;
    try {
      await navigator.clipboard.writeText(href.href);
      setCopy("Link copied");
    } catch {
      setCopy(href.href);
    }
  }

  return <article id={symbol} aria-labelledby={symbol + "-title"} className={styles.card}>
    <div className={styles.byline}>
      <span aria-hidden="true" className={styles.avatar} data-symbol={symbol}>{icons[symbol] ?? symbol.slice(0,2)}</span>
      <div>
        <h2 id={symbol + "-title"}>{symbol.slice(0,-3)} / USD</h2>
        <p>{observation?.provider ?? provider} · {kind}</p>
      </div>
      {chartPairs.some(p => p.symbol === symbol) && <Link className="ml-auto underline" href={"/evidence/"+symbol.toLowerCase()} prefetch={false} aria-label={"Chart for "+symbol}>Chart</Link>}
    </div>
    <div className={styles.quote}>
      <div className="text-sm">{observation ? "Last saved value" : "No saved value"}</div>
      <p>{observation ? usd.format(Number(observation.value)) : "Unavailable"}</p>
      <div className="text-sm">{unit}</div>
    </div>
    {warning && <p className={styles.warning}>
      Latest retrieval {lastAttempt.status === "error" ? "failed" : "returned no data"}.{observation && " Showing the last saved value."}
    </p>}
    <div className={styles.times}>
      {observation && <p>Observed <time dateTime={observation.observedAt}>{displayTime(observation.observedAt)}</time></p>}
      {lastAttempt && <p>Last attempt <time dateTime={lastAttempt.retrievedAt}>{displayTime(lastAttempt.retrievedAt)}</time></p>}
    </div>
    <div className={styles.actions}>
      <button onClick={toggle} aria-pressed={saved} aria-label={(saved ? "Saved " : "Save ") + symbol}>
        <Bookmark size={17} fill={saved ? "currentColor" : "none"} />{saved ? "Saved" : "Save"}
      </button>
      <Link prefetch={false} href={sourcePath(symbol)}><FileText size={17} />Source<span className="sr-only"> for {symbol}</span></Link>
      <button onClick={share}><Link2 size={17} />Copy link<span className="sr-only"> for {symbol}</span></button>
    </div>
    <p aria-live="polite" className="break-all px-5 pb-4 text-sm empty:p-0">{copy}</p>
  </article>;
}

function downloadCollection() {
  if (!window.confirm("Download the market collection as market-collection.json?")) return;
  const link = document.createElement("a");
  link.href = collectionUrl;
  link.download = "market-collection.json";
  link.click();
}

export function CollectionFeed() {
  const { series, failed, loading, refresh } = useCollection();
  const [saved, setSaved] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      return Array.isArray(data) ? data.filter(item => typeof item === "string") : [];
    } catch { return []; }
  });
  const [onlySaved, setOnlySaved] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const savedFilter = useRef<HTMLButtonElement>(null);
  const ready = Boolean(series?.length);
  useEffect(() => {
    if (ready) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [ready]);

  function toggle(symbol: string) {
    const next = saved.includes(symbol) ? saved.filter(s => s !== symbol) : [...saved, symbol];
    // Removing a card from the Saved view also removes its focused button.
    if (onlySaved) savedFilter.current?.focus();
    setSaved(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); }
    catch { setTemporary(true); }
  }
  const posts = (series ?? []).filter(row => !onlySaved || saved.includes(row.symbol))
    .sort((a,b) => timestamp(b) - timestamp(a) || a.symbol.localeCompare(b.symbol));

  return <div className={`feed-layout ${styles.layout}`}>
    <div className={styles.sidebar}>
      <Link href="/research"><ArrowLeft />Research</Link>
      <h1>Market data collection</h1>
      <Link className="mb-2 px-3 underline" href="/evidence">Pair charts</Link>
      <div className={styles.filters}>
        <button aria-pressed={!onlySaved} onClick={() => setOnlySaved(false)}><Newspaper />Feed</button>
        <button ref={savedFilter} aria-pressed={onlySaved} onClick={() => setOnlySaved(true)}><Bookmark />Saved</button>
        <button type="button" onClick={downloadCollection}><Download />Raw JSON</button>
      </div>
      <p>Bookmarks follow instruments {temporary ? "for this visit only" : "on this browser"}.</p>
    </div>
    <section aria-label="Market updates" className="min-w-0 space-y-4">
      <div className={styles.toolbar}>
        <div>
          <h2>{onlySaved ? "Saved instruments" : "Latest observations"}</h2>
          <p role="status">{loading ? "Reading storage…" : failed ? "Storage unavailable. " + (ready ? "Showing the previous snapshot." : "Try refreshing.") :
            !ready ? "No observations collected yet." : "Newest first · Checks storage every minute"}</p>
        </div>
        <button disabled={loading} onClick={refresh}><RefreshCw size={16}/> Refresh</button>
      </div>
      {loading && series === null && <CollectionPlaceholders />}
      {ready && !posts.length && <p aria-live="polite" className="rounded-xl bg-white p-5">Choose Save on a feed post to follow that instrument here.</p>}
      {posts.map(row => <Post key={row.symbol} row={row} saved={saved.includes(row.symbol)} toggle={() => toggle(row.symbol)} />)}
    </section>
  </div>;
}
