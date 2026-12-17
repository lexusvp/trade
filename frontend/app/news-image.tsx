"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { imagePath, type Asset, type Preset } from "@/lib/image-presets";

// These are illustrative photos from the local editorial collection, never RSS URLs.
export function newsPhoto(title:string):Asset {
  if (/\bgold\b/i.test(title)) return "reading-gold";
  if (/\b(stocks?|shares?|trading|indexes|equities)\b/i.test(title)) return "unfinished-candles";
  if (/\b(tax|taxes|debt|mortgages?|budget|inflation|loans?)\b/i.test(title)) return "missing-prices";
  if (/\b(tech|technology|software|ai|chip[s]?)\b/i.test(title)) return "matching-intervals";
  if (/\b(markets?|rates?|bonds?|prices?|earnings)\b/i.test(title)) return "reading-a-spread";
  return "source-trail";
}

export function NewsImage({title,lead=false}:{title:string;lead?:boolean}) {
  const asset = newsPhoto(title);
  return <ProgressivePhoto key={asset} asset={asset} lead={lead}/>;
}

function ProgressivePhoto({asset,lead}:{asset:Asset;lead:boolean}) {
  const frame = useRef<HTMLSpanElement>(null);
  const [preview,setPreview] = useState<"pending"|"ready"|"failed">("pending");
  const [size,setSize] = useState<Preset>();
  const [quality,setQuality] = useState<"pending"|"ready"|"failed">("pending");

  useEffect(()=>{
    const node = frame.current;
    if (!node || preview === "pending") return;
    const observer = new IntersectionObserver(entries=>{
      if (!entries.some(entry=>entry.isIntersecting)) return;
      observer.disconnect();
      const pixels = node.clientWidth * window.devicePixelRatio;
      setSize(pixels <= 480 ? "mobile" : pixels <= 640 ? "card" : pixels <= 960 ? "feature" : "article");
    });
    const start = ()=>observer.observe(node);
    if (document.readyState === "complete") start();
    else window.addEventListener("load",start,{once:true});
    return ()=>{
      window.removeEventListener("load",start);
      observer.disconnect();
    };
  },[preview]);

  return <span ref={frame} className="relative mb-3 block aspect-video w-full overflow-hidden rounded-xl" aria-hidden="true">
    <Image fill unoptimized alt="" className="object-cover"
      preload={lead && preview !== "failed"}
      src={preview === "failed" ? "/images/news-image-unavailable.svg" : imagePath(asset,"preview","jpg")}
      onLoad={()=>{if (preview === "pending") setPreview("ready");}}
      onError={()=>setPreview("failed")}/>
    {size && quality !== "failed" && <Image fill unoptimized alt="" loading="eager"
      className={`object-cover motion-safe:transition-opacity ${quality === "ready" ? "opacity-100" : "opacity-0"}`}
      src={imagePath(asset,size,"webp")} onLoad={()=>setQuality("ready")} onError={()=>setQuality("failed")}/>}
    <span className="absolute bottom-2 left-2 rounded bg-black/75 px-2 py-1 text-xs text-white">
      {preview === "failed" && quality !== "ready" ? "Image unavailable" : "Illustrative photo · Unsplash"}
    </span>
  </span>;
}
