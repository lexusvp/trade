import Link from "next/link";
import { readAccess } from "@/lib/server-access";
import { SiteHeader } from "../../site-header";
import { CollectionBrowser } from "../../market-collection";

export const metadata = { title: "Market data collection — Trade Analysis" };

export default async function CollectionPage() {
  return <>
    <SiteHeader current="/research" access={await readAccess()} />
    <main id="main" className="frame py-10">
      <Link className="inline-block py-3 underline underline-offset-4" href="/research">← Research</Link>
      <h1 className="text-5xl sm:text-6xl">Market data collection</h1>
      <p className="max-w-2xl text-[var(--muted)]">Saved USD observations from each provider. This page checks storage every minute. Refreshing reads the latest saved data without requesting new quotes.</p>
      <CollectionBrowser />
    </main>
  </>;
}
