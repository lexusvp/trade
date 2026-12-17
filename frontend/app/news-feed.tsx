"use client";

import { paginate, Pagination } from "./pagination";
import Image from "next/image";
import Link from "next/link";
import { Bookmark, Heart, Link2, Newspaper } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { headlines } from "@/lib/headlines";

type Snapshot = {stories: ReturnType<typeof headlines>; available:number; total:number};

const subscribe = () => () => {};
const imageFallback = "/images/news-image-unavailable.svg";

export function NewsImage({src}: {src?:string}) {
  const [failed,setFailed] = useState(false);
  const [loaded,setLoaded] = useState(false);

  return <div className="relative mb-3 aspect-video w-full overflow-hidden rounded-xl bg-[var(--card-surface)]">
    <Image fill unoptimized src={imageFallback} alt="" aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover"/>
    {src && !failed && (
      // eslint-disable-next-line @next/next/no-img-element -- Publisher thumbnails load directly, without proxying.
      <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer"
        onLoad={()=>setLoaded(true)}
        onError={()=>setFailed(true)}
        className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity motion-safe:duration-200 ${loaded ? "opacity-100" : "opacity-0"}`}/>
    )}
  </div>;
}

export function Actions({url,sharePath=url}: {url:string;sharePath?:string}) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [message,setMessage] = useState("");
  const key = "trade:reading:" + url;
  const [marks,setMarks] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "[]");
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  });

  function toggle(name:string) {
    const next = marks.includes(name) ? marks.filter(m => m !== name) : [...marks,name];
    setMarks(next);
    try {
      localStorage.setItem(key,JSON.stringify(next));
      setMessage("Updated on this browser.");
    } catch { setMessage("Changes last for this visit."); }
  }

  async function copy() {
    const link = new URL(sharePath,location.origin).href;
    try { await navigator.clipboard.writeText(link); setMessage("Link copied"); }
    catch { setMessage(link); }
  }

  return <>
    <div className="mt-3 flex flex-wrap justify-between border-t text-sm font-semibold text-[var(--green)]">
      {["Like","Save"].map((name,i) => {
        const Icon = i ? Bookmark : Heart;
        const active = ready && marks.includes(name);
        return <button key={name} aria-pressed={active} onClick={()=>toggle(name)}
          className="flex min-h-11 items-center gap-1 rounded-lg px-2 hover:bg-green-50 aria-pressed:bg-green-100">
          <Icon size={16} fill={active ? "currentColor" : "none"}/>{name}
        </button>;
      })}
      <button onClick={copy} className="flex min-h-11 items-center gap-1 px-2"><Link2 size={16}/>Copy link</button>
    </div>
    {message && <p role="status" className="break-all text-xs">{message}</p>}
  </>;
}

export function useNews() {
  const [data,setData] = useState<Snapshot | null>();
  const [attempt,retry] = useState(0);
  useEffect(()=>{
    const controller = new AbortController();
    fetch("/api/news",{signal:controller.signal}).then(r=> {
      if (!r.ok) throw Error();
      return r.json();
    }).then(snapshot=>{if (!controller.signal.aborted) setData(snapshot);})
      .catch(()=>{if (!controller.signal.aborted) setData(null);});
    return ()=>controller.abort();
  },[attempt]);

  return {data, reload:()=>{setData(undefined);retry(x=>x+1);}};
}

export function NewsFeed({limit,page}: {limit?:number;page?:string|string[]}) {
  const {data,reload} = useNews();
  const {current,pages,entries} = paginate(data?.stories ?? [],page,limit ?? 9);
  return <section aria-label="Finance news" className="my-6 min-w-0">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-2xl font-semibold">Finance news</h2>
      <div className="flex flex-wrap gap-4 text-sm underline">
        {limit && <Link className="py-3" href="/news">All headlines</Link>}
        <Link className="py-3" href="/blog">Research blog</Link>
      </div>
    </div>
    <p className="mb-4 text-sm text-[var(--muted)]">Likes and saves stay on this browser. {data && `${data.available} of ${data.total} feeds available.`}</p>
    {data === undefined ? <p>Loading headlines…</p> : !data?.stories.length ?
      <p>Headlines unavailable. <button className="min-h-11 underline" onClick={reload}>Retry</button></p> :
      <div className={limit === 3 ? "grid gap-4 md:grid-cols-3" : "grid gap-4"}>
        {entries.map(story=>
          <article key={story.url} className="flex min-w-0 flex-col rounded-2xl border bg-white p-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
              <Newspaper size={17}/><strong>{story.source}</strong>
              <time className="text-xs text-[var(--muted)]" dateTime={new Date(story.date).toISOString()}>
                {new Date(story.date).toISOString().slice(0,16).replace("T"," ")} UTC
              </time>
            </div>
            <Link href={`/news/${story.id}`} prefetch={false} className="grow hover:underline">
              <NewsImage src={story.image}/>
              <h3 className="break-words text-lg font-semibold leading-snug">{story.title}</h3>
            </Link>
            <Actions url={story.url} sharePath={`/news/${story.id}`}/>
          </article>)}
      </div>}
    {!limit && <Pagination path="/news" current={current} pages={pages}/>}
  </section>;
}
