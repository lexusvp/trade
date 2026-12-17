import Link from "next/link";
import {articles} from "../fixtures";
import {library,ResearchShell} from "../shell";
import styles from "../research.module.css";

export const metadata = {title:"Financial Articles · Finance Research+"};
export default async function Library({searchParams}:{searchParams:Promise<{q?:string;topic?:string}>}) {
  const params = await searchParams;
  const q = typeof params.q==="string" ? params.q.trim() : "";
  const topic = typeof params.topic==="string" ? params.topic : "";
  const hits = articles.filter(a=>(!topic || a.topic===topic) &&
    [a.title,a.summary,a.author,a.institution,a.date].join(" ").toLowerCase().includes(q.toLowerCase()));
  return <ResearchShell reading>
    <h1>Financial Articles</h1>
    <p>Local pilot · Historical releases with AI-assisted editorial notes. Human review pending.</p>
    <form className={styles.filters} action={library}>
      <label>Search publications<input name="q" type="search" defaultValue={q} placeholder="Title, date or institution"/></label>
      <label>Policy decision<select name="topic" defaultValue={topic}>
        <option value="">All decisions</option><option>Cuts</option><option>Holds</option>
      </select></label>
      <button>Search</button><Link href={library}>Clear</Link>
    </form>
    {!hits.length && <p role="status">No matching publications. Try a different search.</p>}
    {hits.map(a=><article key={a.id} className={styles.panel}>
      <small>{a.institution} · <time>{a.date}</time></small>
      <h2><Link href={library+"/"+a.id}>{a.title}</Link></h2>
      <p>{a.summary}</p>
      <small>{a.author} · Federal funds target range</small>
      <a href={a.url}>Original statement ↗</a>
    </article>)}
  </ResearchShell>;
}
