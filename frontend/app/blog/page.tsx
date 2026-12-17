import Link from "next/link";
import { readAccess } from "@/lib/server-access";
import { SiteHeader } from "../site-header";
import { Actions, NewsFeed } from "../news-feed";

export const metadata = {title:"Research blog — Trade Analysis"};

export default async function Blog() {
  return <>
    <SiteHeader current="/blog" access={await readAccess()}/>
    <main id="main" className="feed-layout">
      <div className="feed-rail"><h1>Research blog</h1><Link className="underline" href="/news">Finance news</Link></div>
      <div className="feed-stream">
        <article id="reading-gold" className="feed-card space-y-4">
          <p className="text-sm font-semibold text-[var(--green)]">Trade Analysis · Research notes</p>
          <h2 className="text-3xl font-semibold">Why two gold prices can both be right</h2>
          <p>A headline might quote yesterday’s close while the chart shows a price from this minute. Start by matching the timestamps and checking whether each price is a bid, an ask or a last trade.</p>
          <p>Next, check the units. A spot price per troy ounce and the value of a futures contract describe different quantities. Record the source, unit and time together before comparing observations.</p>
          <Link className="inline-block py-3 underline" href="/evidence/xauusd">Check the gold chart</Link>
          <p className="text-xs">Likes and saves stay on this browser.</p>
          <Actions url="/blog#reading-gold"/>
        </article>
        <NewsFeed limit={2}/>
      </div>
    </main>
  </>;
}
