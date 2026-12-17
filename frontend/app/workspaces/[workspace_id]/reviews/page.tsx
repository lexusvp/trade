import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { backendOrigin } from "@/lib/backend-origin.mjs";
import { readAccess } from "@/lib/server-access";
import { SiteHeader } from "../../../site-header";
import {
  DecisionForm,
  EvidenceList,
  type CitedEvidence,
} from "./decision-form";

export const metadata = { title: "Review queue — Trade Analysis" };

type PendingPlan = {
  plan_id: string;
  workspace_id: string;
  status: string;
  submitted_at: string;
  summary: string;
  submitted_by: string;
  evidence_edition_ids: string[];
  evidence_editions?: CitedEvidence[];
  decision?: {
    outcome: string;
    reason: string;
    reviewer_id: string;
    decided_at: string;
  } | null;
};
type QueuePage = {
  plans: PendingPlan[];
  total: number;
  next_cursor: string | null;
};

async function fetchQueue(
  workspaceId: string,
  session: string | undefined,
  status: string
) {
  const origin = backendOrigin().origin;
  const plans: PendingPlan[] = [];
  const seenCursors = new Set<string>();
  let cursor: string | null = null;
  let total = 0;

  // The API is cursor-paginated. Consume every page so the UI does not silently
  // omit older plans when a workspace exceeds the default page size.
  do {
    const query = new URLSearchParams({ status, limit: "100" });
    if (cursor) query.set("cursor", cursor);
    const response = await fetch(
      `${origin}/api/v1/workspaces/${encodeURIComponent(workspaceId)}/plans?${query.toString()}`,
      {
        headers: session ? { Cookie: `trade_web_session=${session}` } : {},
        cache: "no-store",
        redirect: "error",
      }
    );
    if (response.status === 401 || response.status === 404) return null;
    if (!response.ok) return null;
    const page = (await response.json()) as QueuePage;
    if (!Number.isFinite(page.total) || !Array.isArray(page.plans)) return null;
    total = page.total;
    plans.push(...page.plans);
    cursor = page.next_cursor ?? null;
    if (cursor) {
      if (seenCursors.has(cursor)) return null;
      seenCursors.add(cursor);
    }
  } while (cursor);

  // Do not render a partial queue as if it were complete.
  if (plans.length !== total) return null;
  return { plans, total };
}

export default async function ReviewsPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspace_id: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { workspace_id } = await params;
  const { status = "pending" } = await searchParams;
  const access = await readAccess();
  if (access.role !== "user") {
    redirect(access.role === "public" ? "/login" : "/account");
  }
  const session = (await cookies()).get("trade_web_session")?.value;
  const queue = await fetchQueue(workspace_id, session, status);

  if (!queue) {
    return notFound();
  }

  const isDecided = status === "decided";
  const emptyMessage = isDecided
    ? "No decided plans."
    : "No plans awaiting review.";
  const heading = isDecided ? "Decided plans" : "Review queue";

  return (
    <>
      <SiteHeader current={`/workspaces/${workspace_id}/reviews`} access={access} />
      <main id="main" className="feed-layout team-workspace">
      <header className="workspace-heading feed-rail">
        <div className="eyebrow"><span className="short-rule" /> Team workspace</div>
        <h1>{heading}</h1>
        <p className="intro">
          {queue.total} plan{queue.total !== 1 ? "s" : ""} {isDecided ? "decided" : "awaiting review"} in this workspace.
        </p>
        <nav aria-label="Review queue views" className="page-shortcuts">
          <a className={!isDecided ? "primary-action" : "quiet-link"} href={`/workspaces/${encodeURIComponent(workspace_id)}/reviews?status=pending`}>Awaiting review</a>
          <a className={isDecided ? "primary-action" : "quiet-link"} href={`/workspaces/${encodeURIComponent(workspace_id)}/reviews?status=decided`}>Decided</a>
        </nav>
      </header>
      <section className="plan-queue feed-stream" aria-label={`${isDecided ? "Decided" : "Pending"} plans`}>
        {queue.plans.length === 0 ? (
          <p className="queue-empty">{emptyMessage}</p>
        ) : (
          <ul className="queue-list">
            {queue.plans.map(plan => {
              const decision = plan.decision;
              return (
                <li key={plan.plan_id} className="queue-row">
                  <div className="queue-row-body">
                    <h3>{plan.summary}</h3>
                    <p className="field-hint">
                      Submitted{" "}
                      <time dateTime={plan.submitted_at}>
                        {new Date(plan.submitted_at).toLocaleString()}
                      </time>{" "}
                      by {plan.submitted_by}
                    </p>
                    {decision ? (
                      <>
                        <div className="decision-recorded" aria-label="Recorded decision">
                          <p>
                            <strong>{decision.outcome}</strong>{" "}
                            {decision.reason}
                          </p>
                          <p className="field-hint">
                            Decided by {decision.reviewer_id}{" "}
                            <time dateTime={decision.decided_at}>
                              {new Date(decision.decided_at).toLocaleString()}
                            </time>
                          </p>
                        </div>
                        <EvidenceList evidence={plan.evidence_editions} />
                      </>
                    ) : (
                      <DecisionForm
                        workspaceId={workspace_id}
                        planId={plan.plan_id}
                        evidence={plan.evidence_editions ?? []}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
    </>
  );
}
