import Link from "next/link";
import { readAccess } from "@/lib/server-access";
import { community } from "@/lib/community";
import { SiteHeader } from "../../site-header";
import { Pagination } from "../../pagination";

type Page = {pages:number;current:number;entries:{submission_id:string;title:string;excerpt:string}[]};

export default async function Community({searchParams}:{searchParams:Promise<{page?:string}>}) {
  const {page} = await searchParams;
  const n = typeof page==="string" && /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1;
  const data = await community<Page>("?page="+n).catch(()=>null);
  return <>
    <SiteHeader current="/blog" access={await readAccess()}/>
    <main id="main" className="feed-layout">
      <div className="feed-rail">
        <Link className="underline" href="/blog">← Research blog</Link>
        <h1>Member posts</h1>
        <Link className="underline" href="/blog/write">Write a post</Link>
      </div>
      <div className="feed-stream">
        {!data ? <p>Member posts are currently unavailable.</p> : <>
          {!data.entries.length && <p>Approved member articles will appear here.</p>}
          {data.entries.map(post=><article className="feed-card space-y-3" key={post.submission_id}>
            <p>Community contributor</p>
            <h2 className="text-2xl font-semibold"><Link className="underline" href={"/blog/community/"+post.submission_id}>{post.title}</Link></h2>
            <p>{post.excerpt}</p>
          </article>)}
          <Pagination path="/blog/community" pages={data.pages} current={data.current}/>
        </>}
      </div>
    </main>
  </>;
}
