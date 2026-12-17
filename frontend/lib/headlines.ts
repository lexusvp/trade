import { XMLParser } from "fast-xml-parser";

export const outlets = [
  ["BBC Business","https://feeds.bbci.co.uk/news/business/rss.xml","bbc.com","bbc.co.uk","bbci.co.uk"],
  ["CNBC","https://www.cnbc.com/id/100003114/device/rss/rss.html","cnbc.com","cnbcfm.com"],
  ["MarketWatch","https://feeds.content.dowjones.io/public/rss/mw_topstories","marketwatch.com","barrons.com","wsj.net"],
  ["Financial Times","https://www.ft.com/markets?format=rss","ft.com"],
  ["The Guardian","https://www.theguardian.com/business/rss","theguardian.com","guim.co.uk"],
  ["Bloomberg","https://feeds.bloomberg.com/markets/news.rss","bloomberg.com","bwbx.io"],
  ["New York Times","https://rss.nytimes.com/services/xml/rss/nyt/Business.xml","nytimes.com","nyt.com"],
  ["Fortune","https://fortune.com/feed/","fortune.com"],
  ["NPR","https://feeds.npr.org/1006/rss.xml","npr.org"],
];

function safe(value: unknown, hosts: string[]) {
  if (typeof value !== "string" || !URL.canParse(value)) return;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.port ||
    !hosts.some(host => url.hostname === host || url.hostname.endsWith("." + host))) return;
  return url.href;
}

export function headlines(xml: string, [source,,...hosts]: string[]) {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) return [];
  const parser = new XMLParser({ignoreAttributes:false, processEntities:false, parseTagValue:false,
    isArray: name => name === "item"});
  const items: Record<string, unknown>[] = parser.parse(xml)?.rss?.channel?.item ?? [];
  return items.flatMap(item => {
    const url = safe(item?.link, hosts);
    const date = Date.parse(String(item?.pubDate));
    if (!url || !Number.isFinite(date) || typeof item.title !== "string" || !item.title.trim()) return [];
    const media = [item["media:content"],item["media:thumbnail"],item.enclosure].flat();
    const image = media.map(entry => {
      if (!entry || typeof entry !== "object" || !("@_url" in entry)) return;
      if ("@_type" in entry && !String(entry["@_type"]).startsWith("image/")) return;
      return safe(entry["@_url"], hosts);
    }).find(Boolean);
    return [{source, url, date, image,
      title:item.title.replaceAll("&amp;", "&").replaceAll("&#39;", "'").replaceAll("&quot;", '"').slice(0,260)}];
  }).slice(0,6);
}
