import {notFound} from "next/navigation";
import {articles} from "../../fixtures";
import {library,ResearchShell} from "../../shell";
import styles from "../../research.module.css";
import Link from "next/link";

export default async function Article({params}:{params:Promise<{id:string}>}) {
  const {id} = await params;
  const item = articles.find(a=>a.id===id);
  if (!item) notFound();
  return <ResearchShell reading>
    <Link href={library}>← All financial articles</Link>
    <article className={styles.panel}>
      <small>{item.institution} · <time>{item.date}</time> · Historical release</small>
      <h1>{item.title}</h1>
      <p>Original statement by {item.author}</p>
      <a href={item.url}>Read the original statement ↗</a>
      <h2>Decision summary</h2>
      <p>{item.summary}</p>
      <h2>Reading the federal funds target range</h2>
      <p>{item.note}</p>
      <small>Local pilot · Summary and interpretation by OpenAI GPT-6, 18 Dec 2026. Human review pending. Source ID {item.id}.</small>
    </article>
  </ResearchShell>;
}
