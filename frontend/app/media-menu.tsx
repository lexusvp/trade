"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ChevronDown, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { headlines } from "@/lib/headlines";
import styles from "./media-menu.module.css";

type Article = {slug:string; title:string; topic:string; photo:string};

function Preview({photo,label,title}:{photo?:string; label:string; title:string}) {
  const [failed,setFailed] = useState(false);
  return <>
    <Image width={84} height={64} unoptimized alt="" referrerPolicy="no-referrer"
      src={photo && !failed ? photo : "/images/news-image-unavailable.svg"}
      onError={()=>setFailed(true)}/>
    <span><small>{label}</small><strong>{title}</strong></span>
  </>;
}

function FeaturedNews() {
  const [stories,setStories] = useState<ReturnType<typeof headlines>>();
  useEffect(()=>{
    const controller = new AbortController();
    fetch("/api/news",{signal:controller.signal})
      .then(response=>response.ok ? response.json() : {stories:[]})
      .then(({stories})=>setStories(stories.slice(0,2)))
      .catch(()=>{ if (!controller.signal.aborted) setStories([]); });
    return ()=>controller.abort();
  },[]);
  if (!stories?.length) return <p role="status">{stories ? "Headlines unavailable. Open News to retry." : "Loading headlines…"}</p>;
  return stories.map(story=><a key={story.url} href={story.url} rel="noreferrer">
    <Preview photo={story.image} title={story.title} label={story.source}/>
    <ArrowUpRight size={15} aria-hidden="true"/>
  </a>);
}

export function MediaMenu({articles,current}:{articles:Article[]; current:string}) {
  const [open,setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if (!open) return;
    function dismiss(event:PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown",dismiss);
    return ()=>document.removeEventListener("pointerdown",dismiss);
  },[open]);
  return <div ref={root} className={styles.menu}
    onBlur={event=>{if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);}}
    onKeyDown={event=>{
      if (event.key === "Escape" && open) {
        setOpen(false);
        trigger.current?.focus();
      }
    }}>
    <button ref={trigger} type="button" aria-expanded={open} aria-controls="media-panel"
      data-active={current === "/news" || current.startsWith("/blog")}
      onClick={()=>setOpen(!open)}>News Media <ChevronDown size={16} aria-hidden="true"/></button>
    <div id="media-panel" hidden={!open} className={styles.panel}
      onClick={event=>{if ((event.target as Element).closest("a")) setOpen(false);}}>
      {open && <>
        <section aria-label="Featured news">
          <Link className={styles.heading} href="/news" aria-current={current==="/news"?"page":undefined}>News <ArrowRight size={18}/></Link>
          <FeaturedNews/>
        </section>
        <section aria-label="Featured blog articles">
          <Link className={styles.heading} href="/blog" aria-current={current==="/blog"?"page":undefined}>Blog <ArrowRight size={18}/></Link>
          {articles.map(post=><Link key={post.slug} href={"/blog/"+post.slug}>
            <Preview photo={post.photo} label={post.topic} title={post.title}/>
          </Link>)}
        </section>
      </>}
    </div>
  </div>;
}
