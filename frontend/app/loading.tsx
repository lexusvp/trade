import { Skeleton } from "./ui-skeleton";

export default function Loading() {
  return (
    <main className="frame" id="main" aria-busy="true" aria-label="Loading workspace">
      <div className="skeleton-row" style={{ maxWidth: 360, paddingTop: 44 }}>
        <Skeleton width={112} />
        <Skeleton variant="block" width="88%" height={54} />
        <Skeleton width="74%" />
      </div>
      <section className="skeleton-card" style={{ marginTop: 36 }} aria-hidden="true">
        <Skeleton width={124} />
        <Skeleton variant="block" height={42} width="62%" />
        <Skeleton width="92%" />
        <Skeleton width="78%" />
      </section>
      <p className="field-hint" role="status">Loading your research workspace…</p>
    </main>
  );
}
