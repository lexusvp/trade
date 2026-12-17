import Link from "next/link";
import { canOpen, siteLinks } from "@/lib/access";
import type { SiteAccess } from "@/lib/server-access";
import { SessionRefresh } from "./session-refresh";
import { MediaMenu } from "./media-menu";
import { posts } from "@/lib/posts";

export function SiteHeader({ current, access }: { current: string; access: SiteAccess | null }) {
  // While a session is pending, show only navigation shared by all visitors.
  const links = siteLinks.filter(link => access ? canOpen(access, link.path) : link.access === "public");
  return <header className="masthead">
    {access && <SessionRefresh validFor={access.validFor} />}
    <div className="masthead-inner frame">
      <Link href="/" className="wordmark" aria-label="Trade Analysis home">
        <span aria-hidden="true" className="brand-mark"><i /><i /><i /></span>Trade Analysis
      </Link>
      <nav aria-label="Workspace">
        {links.map(link => <Link key={link.path} href={link.path} aria-current={current === link.path ? "page" : undefined}>
          {link.label}
        </Link>)}
        {access && <MediaMenu current={current} articles={posts.slice(0,2).map(({slug,title,image,topic}) => ({
          slug, title, topic, photo:image.src.replace("w=1200","w=240")
        }))}/>}
        {access?.role === "public" && <Link href="/login" aria-current={current === "/login" ? "page" : undefined}>Sign in</Link>}
      </nav>
    </div>
  </header>;
}
