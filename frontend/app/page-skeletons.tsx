import { readAccess } from "@/lib/server-access";
import { SiteHeader } from "./site-header";
import { Skeleton } from "./ui-skeleton";

type PageKind =
  | "home" | "detail" | "account" | "api" | "dashboard" | "sample"
  | "charts" | "evidence" | "login" | "collection" | "source"
  | "notice" | "workspace" | "reviews";

function Lines({ count = 3, widths = ["100%", "88%", "72%"] }: { count?: number; widths?: string[] }) {
  return <div className="skeleton-row">{Array.from({ length: count }, (_, i) =>
    <Skeleton key={i} width={widths[i % widths.length]} />)}</div>;
}

function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`skeleton-card ${className}`}>{children}</section>;
}

function MetricGrid({ count = 3 }: { count?: number }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{Array.from({ length: count }, (_, i) =>
    <Panel key={i}><Skeleton width="42%" /><Skeleton variant="value" width="70%" height={38} /><Lines count={2} widths={["92%", "66%"]} /></Panel>)}</div>;
}

function PageBody({ kind }: { kind: PageKind }) {
  if (kind === "home") return <main className="frame" id="main" aria-busy="true" aria-label="Loading overview">
    <section className="grid gap-8 py-12 lg:grid-cols-2 lg:items-center">
      <div><Skeleton width={160} /><Skeleton variant="block" width="88%" height={90} /><Lines widths={["86%", "72%"]} />
        <div className="mt-6 flex flex-wrap gap-3"><Skeleton variant="block" width={172} height={46} /><Skeleton variant="block" width={112} height={46} /></div></div>
      <Panel><Skeleton width="34%" /><Skeleton variant="block" height={34} width="72%" /><MetricGrid count={2} /></Panel>
    </section>
    <Panel className="mb-8"><Skeleton width={140} /><Skeleton variant="block" width="58%" height={34} /><MetricGrid /></Panel>
    <Panel><Skeleton width={120} /><Skeleton variant="block" width="48%" height={32} /><Lines count={5} widths={["100%", "91%", "84%", "96%", "72%"]} /></Panel>
  </main>;
  if (kind === "detail") return <main className="feed-layout detail-page" id="main" aria-busy="true">
    <div className="feed-rail"><Skeleton width={120} /><Skeleton width={160} /><Skeleton variant="block" width="90%" height={66} /></div>
    <article className="feed-stream"><Panel><Skeleton variant="block" width="90%" height={34} /><Lines count={5} /><Skeleton variant="block" width={164} height={46} /></Panel><Panel><Skeleton width="45%" /><Lines count={4} /></Panel></article>
  </main>;
  if (kind === "account" || kind === "login") return <main className="feed-layout account-page" id="main" aria-busy="true">
    <div className="feed-rail"><Skeleton width={118} /><Skeleton variant="block" width="90%" height={58} /></div>
    <div className="feed-stream"><Panel><Skeleton width="42%" /><Skeleton variant="block" width="74%" height={42} /><Lines count={2} />
      <Skeleton variant="block" width="100%" height={48} /><Skeleton variant="block" width="100%" height={48} /><Skeleton variant="block" width="58%" height={46} /></Panel>
      <Panel><Skeleton width="36%" /><Lines count={4} /></Panel></div>
  </main>;
  if (kind === "api") return <main className="feed-layout" id="main" aria-busy="true">
    <header className="feed-rail space-y-3"><Skeleton width={170} /><Skeleton variant="block" width="76%" height={56} /><Lines count={2} /></header>
    <div className="feed-stream"><Panel><Skeleton width="32%" /><Skeleton variant="block" height={44} /><Skeleton variant="block" height={120} /><Skeleton variant="block" width={132} height={44} /></Panel></div>
  </main>;
  if (kind === "dashboard") return <main className="feed-layout" id="main" aria-busy="true">
    <div className="feed-rail"><Skeleton width={150} /><Skeleton width={120} /><Skeleton variant="block" width="90%" height={76} /><Lines count={3} /><div className="flex gap-2"><Skeleton width={130} height={28} /><Skeleton width={130} height={28} /></div></div>
    <div className="feed-stream"><MetricGrid /><div className="mt-6 grid gap-4 lg:grid-cols-2"><Panel><Skeleton width="48%" /><Skeleton variant="block" height={34} /><Lines count={5} /></Panel><Panel><Skeleton width="48%" /><Skeleton variant="block" height={34} /><Lines count={5} /></Panel></div><Panel className="mt-4"><Skeleton width="35%" /><Lines count={3} /></Panel></div>
  </main>;
  if (kind === "sample") return <main className="feed-layout" id="main" aria-busy="true">
    <div className="feed-rail"><Skeleton width={140} /><Skeleton width={130} /><Skeleton variant="block" width="90%" height={64} /><Lines count={2} /></div>
    <div className="feed-stream"><MetricGrid count={2} /><Panel className="mt-4"><Skeleton width="34%" /><Lines count={5} /></Panel><Lines count={2} /></div>
  </main>;
  if (kind === "charts" || kind === "evidence") return <main className="feed-layout" id="main" aria-busy="true">
    <div className="feed-rail"><Skeleton width={128} /><Skeleton variant="block" width="80%" height={54} /><Skeleton width="72%" /><Panel><Skeleton width="42%" /><Skeleton variant="block" height={44} /><Skeleton variant="block" height={44} /></Panel><Panel><Skeleton width="55%" /><Lines count={4} /></Panel></div>
    <div className="feed-stream"><div className="flex items-center justify-between"><Skeleton width="40%" height={32} /><Skeleton width={110} /></div>
      <Panel className="mt-4"><Skeleton width="26%" /><Skeleton variant="block" height={280} width="100%" /><div className="flex gap-2"><Skeleton width={74} /><Skeleton width={74} /><Skeleton width={74} /></div></Panel>
      <Panel><Skeleton width="35%" /><Lines count={4} /></Panel></div>
  </main>;
  if (kind === "collection") return <main className="min-h-screen bg-[#f1f3f5] px-3 py-5 sm:px-6 sm:py-9" id="main" aria-busy="true">
    <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[minmax(240px,0.7fr)_minmax(0,1.5fr)]">
      <Panel><Skeleton width={112} /><Skeleton variant="block" width="92%" height={62} /><Skeleton width={90} /><div className="mt-5 flex gap-2"><Skeleton width={84} height={40} /><Skeleton width={84} height={40} /></div><Lines count={4} /></Panel>
      <div className="space-y-4">{Array.from({length:4},(_,i)=><Panel key={i}><div className="flex items-center gap-3"><Skeleton variant="block" width={42} height={42} /><div className="flex-1"><Skeleton width="35%" /><Skeleton width="54%" /></div></div><Skeleton variant="block" width="62%" height={48} /><Lines count={2} /><div className="flex gap-3"><Skeleton width={70} height={34} /><Skeleton width={70} height={34} /><Skeleton width={90} height={34} /></div></Panel>)}</div>
    </div>
  </main>;
  if (kind === "source") return <main className="feed-layout" id="main" aria-busy="true">
    <div className="feed-rail"><Skeleton width={124} /><Skeleton width={130} /><Skeleton variant="block" width="86%" height={58} /><Skeleton variant="block" width={132} height={44} /></div>
    <div className="feed-stream"><Panel><Skeleton width="40%" /><Skeleton variant="block" height={36} width="58%" /><Lines count={3} /></Panel><Panel><Skeleton width="42%" /><Lines count={4} /></Panel></div>
  </main>;
  if (kind === "notice") return <main className="feed-layout" id="main" aria-busy="true">
    <div className="feed-rail"><Skeleton width={110} /><Skeleton variant="block" width="82%" height={62} /><Skeleton width="58%" /></div>
    <article className="feed-stream space-y-8">{Array.from({length:4},(_,i)=><section key={i}><Skeleton width="48%" height={30} /><Lines count={4} widths={["100%","94%","88%","72%"]} /></section>)}</article>
  </main>;
  if (kind === "workspace" || kind === "reviews") return <main className="feed-layout team-workspace" id="main" aria-busy="true">
    <header className="workspace-heading feed-rail"><Skeleton width={154} /><Skeleton variant="block" width="82%" height={58} /><Lines count={2} /><div className="flex gap-2"><Skeleton width={100} height={38} /><Skeleton width={100} height={38} /><Skeleton width={100} height={38} /></div></header>
    <section className="plan-queue feed-stream space-y-4">{Array.from({length:3},(_,i)=><Panel key={i}><Skeleton variant="block" width="72%" height={32} /><Lines count={2} /><Skeleton variant="block" width="100%" height={78} /><div className="flex gap-3"><Skeleton width={126} height={42} /><Skeleton width={126} height={42} /></div></Panel>)}</section>
  </main>;
  return <main className="frame" id="main" aria-busy="true"><Panel><Skeleton width={150} /><Skeleton variant="block" width="70%" height={52} /><Lines count={5} /></Panel></main>;
}

export async function PageSkeleton({ kind, current = "" }: { kind: PageKind; current?: string }) {
  const access = await readAccess();
  return <><SiteHeader current={current} access={access} /><PageBody kind={kind} /><p className="field-hint mx-auto my-5 w-[min(1120px,89%)]" role="status">Loading page…</p></>;
}
