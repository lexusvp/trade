import Link from "next/link";
import { EditorialImage } from "@/app/editorial-image";
import { readAccess } from "@/lib/server-access";
import { SiteHeader } from "../site-header";
import { Actions } from "../news-feed";
import { posts } from "@/lib/posts";
import { paginate, Pagination } from "../pagination";

export const metadata = {title:"Research blog — Trade Analysis"};

export default async function Blog({searchParams}:{searchParams:Promise<{page?:string|string[]}>}) {
  const {entries,current,pages} = paginate(posts,(await searchParams).page,3);
  return <>
    <SiteHeader current="/blog" access={await readAccess()}/>
    <main id="main" className="feed-layout">
      <div className="feed-rail"><h1>Research blog</h1><nav className="grid gap-3">
        <Link className="underline" href="/blog/community">Member posts</Link>
        <Link className="underline" href="/news">Finance news</Link>
        <Link className="rounded-xl bg-[var(--green)] p-3 text-center text-white" href="/blog/write">Write a post</Link>
        <p className="text-sm">Submissions are available to paid members. Likes and saves stay on this browser.</p>
      </nav></div>
      <div className="feed-stream">
        {entries.map(post=><article key={post.slug} id={post.slug} className="feed-card space-y-3">
          <p className="text-sm font-semibold text-[var(--green)]">Trade Analysis · {post.topic}</p>
          <Link href={"/blog/"+post.slug} aria-label={"Read "+post.title} className="block overflow-hidden rounded-xl">
            <EditorialImage id={post.slug} size="card" alt={post.image.alt} className="aspect-video w-full object-cover"/>
          </Link>
          <p className="text-xs text-[var(--muted)]">Photo via <a href="https://unsplash.com/" rel="noreferrer" className="underline">Unsplash</a></p>
          <h2 className="text-2xl font-semibold"><Link className="hover:underline" href={"/blog/"+post.slug}>{post.title}</Link></h2>
          <p>{post.paragraphs[0]}</p>
          <Link className="inline-block py-3 underline" href={"/blog/"+post.slug} aria-label={"Read "+post.title}>Read article →</Link>
          <Actions url={"/blog/"+post.slug}/>
        </article>)}
        <Pagination path="/blog" current={current} pages={pages}/>
      </div>
    </main>
  </>;
}
