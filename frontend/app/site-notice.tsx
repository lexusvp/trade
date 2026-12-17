import Link from "next/link";
import { readAccess } from "@/lib/server-access";
import { SiteHeader } from "./site-header";

export async function SiteNotice({title, children}:{title:string;children:React.ReactNode}) {
  return <>
    <SiteHeader current="" access={await readAccess()} />
    <main className="feed-layout" id="main">
      <div className="feed-rail">
        <Link className="inline-block py-3 underline" href="/">← Overview</Link>
        <h1>{title}</h1>
        <p className="text-sm">Trade Analysis · Development preview</p>
      </div>
      <article className="feed-stream space-y-4 leading-relaxed [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_a]:underline">
        {children}
      </article>
    </main>
  </>;
}
