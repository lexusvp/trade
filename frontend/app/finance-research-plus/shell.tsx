import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePage } from "@/lib/server-access";
import { SiteHeader } from "../site-header";
import styles from "./research.module.css";

export const root = "/finance-research-plus";
export const library = root + "/articles";

export async function ResearchShell({children,reading=false}:{children:React.ReactNode;reading?:boolean}) {
  if (process.env.FINANCE_RESEARCH_PILOT !== "1") notFound();
  const access = await requirePage(reading ? library : root);
  return <>
    <SiteHeader access={access} current={root}/>
    <main id="main" className={styles.main}>
      <div className={styles.header}>
        <strong>Finance Research+</strong>
        <nav aria-label="Finance Research+">
          <Link href={root} aria-current={!reading ? "page" : undefined}>Macroeconomics</Link>
          <Link href={library} aria-current={reading ? "page" : undefined}>Financial Articles</Link>
        </nav>
      </div>
      {children}
    </main>
  </>;
}
