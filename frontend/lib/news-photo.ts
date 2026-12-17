import sharp from "sharp";
import { headlines, outlets } from "./headlines";
import { presets, type Preset } from "./image-presets";

// Only resolve URLs published by the configured feed for this story.
const origins:Record<string,string[]> = {
  "BBC Business":["ichef.bbci.co.uk"],
  "CNBC":["image.cnbcfm.com"],
  "MarketWatch":["images.mktw.net"],
  "Financial Times":["www.ft.com","images.ft.com"],
  "The Guardian":["i.guim.co.uk"],
  "Bloomberg":["assets.bwbx.io"],
  "New York Times":["static01.nyt.com"],
  "Fortune":["fortune.com"],
  "NPR":["npr.brightspotcdn.com","media.npr.org"],
};

export function validPhoto(source:string,raw:string) {
  if (!URL.canParse(raw)) return;
  const url = new URL(raw);
  if (url.protocol !== "https:" || url.username || url.password || url.port ||
      !origins[source]?.includes(url.hostname)) return;
  if (source==="Fortune" && !url.pathname.startsWith("/img-assets/")) return;
  return url.href;
}

async function read(url:string,limit:number,types:RegExp,feed=false) {
  const res = await fetch(url,{redirect:"error",credentials:"omit",signal:AbortSignal.timeout(5000),
    ...(feed ? {next:{revalidate:120}} : {cache:"no-store" as const})});
  if (!res.ok || !res.body || !types.test(res.headers.get("content-type")??"") ||
      Number(res.headers.get("content-length"))>limit) {
    await res.body?.cancel();
    throw Error("Unavailable source");
  }
  const reader = res.body.getReader();
  const chunks:Uint8Array[]=[];
  let length=0;
  try {
    while (true) {
      const {done,value}=await reader.read();
      if (done) break;
      length+=value.length;
      if (length>limit) throw Error("Source exceeds limit");
      chunks.push(value);
    }
    return Buffer.concat(chunks);
  } finally {await reader.cancel();}
}

export function metadataPhoto(html:string) {
  for (const tag of html.matchAll(/<meta\s[^>]{1,4096}>/gi)) {
    if (!/\s(?:property|name)=["']og:image["']/i.test(tag[0])) continue;
    return tag[0].match(/\scontent=["']([^"']+)["']/i)?.[1].replaceAll("&amp;","&");
  }
}

export async function renderNewsPhoto(outlet:string[],id:string,size:Preset) {
  const xml=await read(outlet[1],1500000,/xml|rss|text\/plain/i,true);
  const story=headlines(xml.toString(),outlet,40).find(item=>item.id===id);
  if (!story) return;
  const candidates=story.photos.filter(p=>validPhoto(story.source,p.url));
  const choice=size==="preview" ? candidates[0] : candidates.at(-1);
  let url=choice?.url;
  if (!url && ["www.cnbc.com","www.npr.org","www.ft.com","www.bloomberg.com"].includes(new URL(story.url).hostname)) {
    const html=await read(story.url,3000000,/^text\/html/i);
    const photo=metadataPhoto(html.toString());
    if (photo) url=validPhoto(story.source,photo);
  }
  if (!url) return;
  if (story.source==="BBC Business" && size!=="preview")
    url=url.replace("/ace/standard/240/","/ace/standard/960/");
  const bytes=await read(url,6*1024*1024,/^image\/(jpeg|png|webp)(;|$)/i);
  const input=sharp(bytes,{limitInputPixels:16_000_000,failOn:"warning"});
  const meta=await input.metadata();
  if (!["jpeg","webp","png"].includes(meta.format) || meta.width<100 || meta.height<50 || (meta.pages??1)>1) return;
  const [width,height]=presets[size];
  const result=input.rotate().resize(width,height,{fit:"cover",withoutEnlargement:true}).timeout({seconds:3});
  return (size==="preview" ? result.jpeg({quality:62}) : result.webp({quality:80})).toBuffer();
}

export { outlets };
