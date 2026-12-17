export default function Loading() {
  return (
    <main className="frame" id="main" aria-busy="true" aria-label="Loading workspace">
      <div className="skeleton-row" style={{ maxWidth: 360, paddingTop: 44 }}>
        <span className="skeleton skeleton-line" style={{ width: 112 }} />
        <span className="skeleton skeleton-block" style={{ width: "88%", height: 54 }} />
        <span className="skeleton skeleton-line" style={{ width: "74%" }} />
      </div>
      <section className="skeleton-card" style={{ marginTop: 36 }} aria-hidden="true">
        <span className="skeleton skeleton-line" style={{ width: 124 }} />
        <span className="skeleton skeleton-block" style={{ height: 42, width: "62%" }} />
        <span className="skeleton skeleton-line" style={{ width: "92%" }} />
        <span className="skeleton skeleton-line" style={{ width: "78%" }} />
      </section>
      <p className="field-hint" role="status">Loading your research workspace…</p>
    </main>
  );
}
