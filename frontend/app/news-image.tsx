"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { imagePath, type Preset } from "@/lib/image-presets";

export function NewsImage({path,lead=false}:{path?:string;lead?:boolean}) {

  return <ProgressivePhoto key={path} path={path} lead={lead}/>;
}

function ProgressivePhoto({path:publisherPath,lead}:{path?:string;lead:boolean}) {
  const [path,setPath] = useState(publisherPath);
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
      src={path ? path+"/preview.jpg" : imagePath("source-trail","preview","jpg")}
      onLoad={()=>{if (preview === "pending") setPreview("ready");}}
      onError={()=>path ? setPath(undefined) : setPreview("failed")}/>
    {size && quality !== "failed" && <Image fill unoptimized alt="" loading="eager"
      className={`object-cover motion-safe:transition-opacity ${quality === "ready" ? "opacity-100" : "opacity-0"}`}
      src={path ? path+"/"+size+".webp" : imagePath("source-trail",size,"webp")} onLoad={()=>setQuality("ready")} onError={()=>setQuality("failed")}/>}
    {!path && <span className="absolute bottom-2 left-2 rounded bg-black/75 px-2 py-1 text-xs text-white">
      Illustration · Unsplash
    </span>}
  </span>;
}
