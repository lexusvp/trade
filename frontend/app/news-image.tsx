"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Preset } from "@/lib/image-presets";

export function NewsImage({path,lead=false}:{path:string;lead?:boolean}) {
  if (!path) return null;
  return <ProgressivePhoto key={path} path={path} lead={lead}/>;
}

function ProgressivePhoto({path,lead}:{path:string;lead:boolean}) {
  const frame = useRef<HTMLSpanElement>(null);
  const [preview,setPreview] = useState<"pending"|"ready"|"failed">("pending");
  const [size,setSize] = useState<Preset>();
  const [quality,setQuality] = useState<"pending"|"ready"|"failed">("pending");

  useEffect(()=>{
    const node = frame.current;
    if (!node || preview !== "ready") return;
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

  if (preview === "failed") return null;
  return <span ref={frame} className="relative mb-3 block aspect-video w-full overflow-hidden rounded-xl" aria-hidden="true">
    <Image fill unoptimized alt="" className="object-cover"
      preload={lead}
      src={path+"/preview.jpg"}
      onLoad={()=>{if (preview === "pending") setPreview("ready");}}
      onError={()=>setPreview("failed")}/>
    {size && quality !== "failed" && <Image fill unoptimized alt="" loading="eager"
      className={`object-cover motion-safe:transition-opacity ${quality === "ready" ? "opacity-100" : "opacity-0"}`}
      src={path+"/"+size+".webp"} onLoad={()=>setQuality("ready")} onError={()=>setQuality("failed")}/>}
  </span>;
}
