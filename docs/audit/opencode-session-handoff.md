# OpenCode handoff · Trace the shared database session

[Issue #51 · assignment register](https://github.com/vitrixLab/trade/issues/51) · [Issue #58 · Agent 1 workflow](https://github.com/vitrixLab/trade/issues/58) · [Documentation and linking protocol](https://github.com/vitrixLab/trade/issues/29#issuecomment-7771058121)

**OpenCode, trace [get_db()](https://github.com/vitrixLab/trade/blob/aab525b1e1d8f1bf150bc52a9572d48d5c4d5b23/backend/app/db/session.py#L33-L39) first.** Explain why account and workspace features appear connected to research, private runs, synthetic pair replay, signal computation and storage migration. Deliver a source-backed dependency map and a short explanation of what a change to session handling could affect. Keep this investigation read-only with respect to application code and data.

## What the previous run established

The local Graphify report lists 254 files, 2,752 nodes, 4,179 links and 243 communities. The saved graph names [the workflow revision](https://github.com/vitrixLab/trade/commit/aab525b1e1d8f1bf150bc52a9572d48d5c4d5b23) as its build commit. The checkout also has uncommitted edits. Record the working-tree diff separately before attributing results to that commit.

The earlier run reported 686 dangling endpoints and 204 collapsed edges. Every exported link currently has both endpoints in the node set. The stage at which the warnings occurred remains unknown. The local folder contains the HTML view, report and JSON graph. No top-level manifest was present at inspection. Confirm the tool version, warning stage and incremental state before claiming a cached rebuild. Preserve the original files and keep generated graphs local.

```text
graphify-out/graph.json
SHA-256 8f475580aac14f42c9046fd4ec1ed92581533871e7547b1b03a0d33bb6ed0e90
```

## Starting evidence

The [session provider](https://github.com/vitrixLab/trade/blob/aab525b1e1d8f1bf150bc52a9572d48d5c4d5b23/backend/app/db/session.py#L33-L39) creates a SQLAlchemy session, yields it and closes it in a finally block. Five endpoint modules declare 22 direct dependencies at the pinned revision. Several features share the same provider. A graph connection alone cannot establish that one feature calls another, shares its data or grants access.

| Source | Declarations | What to follow |
|---|---:|---|
| [Account and session](https://github.com/vitrixLab/trade/blob/aab525b1e1d8f1bf150bc52a9572d48d5c4d5b23/backend/app/api/v1/endpoints/account.py#L212-L356) | 6 | Follow the caller identity check and the database operations it performs. |
| [Workspace plans](https://github.com/vitrixLab/trade/blob/aab525b1e1d8f1bf150bc52a9572d48d5c4d5b23/backend/app/api/v1/endpoints/workspace_plans.py#L47-L70) | 8 | Trace the active session and membership lookup before the route handler. |
| [Private runs](https://github.com/vitrixLab/trade/blob/aab525b1e1d8f1bf150bc52a9572d48d5c4d5b23/backend/app/api/v1/endpoints/private_runs.py#L23-L62) | 3 | Follow the member dependency, authorization and enqueue path separately. |
| [Legacy research](https://github.com/vitrixLab/trade/blob/aab525b1e1d8f1bf150bc52a9572d48d5c4d5b23/backend/app/api/v1/endpoints/ai_research.py#L48-L60) | 4 | Check whether each injected session is actually used or passed onward. |
| [Transaction plans](https://github.com/vitrixLab/trade/blob/aab525b1e1d8f1bf150bc52a9572d48d5c4d5b23/backend/app/api/v1/endpoints/transaction_plans.py#L29-L40) | 1 | Separate the researcher role check from persistence and human review. |

## Work checklist

- [ ] Record the exact revision, dirty paths, Graphify version and graph digest. Reproduce the inventory from the repository root using the commands below. If the branch advanced, compare both revisions.
- [ ] For every declaration, follow the handler and its dependencies. Record the first read, write, commit, rollback and cleanup where applicable. Identify unused injections. Check whether the member dependency and private-run handler receive the same session in one request.
- [ ] Trace [synthetic pair replay](https://github.com/vitrixLab/trade/blob/aab525b1e1d8f1bf150bc52a9572d48d5c4d5b23/backend/app/pair_replay.py), signal computation and storage migration from their graph nodes. Record the exact node IDs, edge directions, relation types and source locations. Distinguish an import, a call, a test override and community membership. If no execution path is supported, record the search scope and leave the claim unresolved.
- [ ] Inspect [account test overrides](https://github.com/vitrixLab/trade/blob/aab525b1e1d8f1bf150bc52a9572d48d5c4d5b23/backend/tests/test_account.py#L73) and [workspace test overrides](https://github.com/vitrixLab/trade/blob/aab525b1e1d8f1bf150bc52a9572d48d5c4d5b23/backend/tests/test_workspace_plans.py#L65). Run the relevant isolated tests using disposable local data. Explain which production behavior the overrides bypass. Record failures, skips and missing prerequisites.
- [ ] Reconcile graph warnings against the exported links. If raw extraction logs are unavailable, retain the reported counts as unverified. Defer the asset registry and deployment questions until the session trace is complete.

```powershell
git rev-parse HEAD
git status --short
git grep -n -F 'Depends(get_db)' aab525b1e1d8f1bf150bc52a9572d48d5c4d5b23 -- backend/app
Get-FileHash -Algorithm SHA256 graphify-out/graph.json
python -B -c "import json; g=json.load(open('graphify-out/graph.json', encoding='utf8')); ids={n['id'] for n in g['nodes']}; print(g['built_at_commit'], len(ids), len(g['links']), sum(e['source'] not in ids or e['target'] not in ids for e in g['links']))"
```

## Return for review

Write the findings in `docs/audit/opencode-session-trace.md` and link back to this handoff. Include one row per path with its source link, graph relation, observed database use, authorization check, test evidence and confidence. Account for all five direct modules and give an explicit verdict for each proposed indirect connection. State the narrowest change supported by the evidence, including the option to leave the code unchanged.

Use [the linking rule](https://github.com/vitrixLab/trade/issues/29#issuecomment-7771058121) throughout. Pin links to the revision examined. End the report and commit with your actual tool, model, role, UTC timestamp, input revision, checks run and limitations. Keep worker findings separate from reviewer acceptance. Omit credentials, private data and raw graph exports.

### AI transparency

OpenAI Codex · GPT-6 · QA handoff author · 17 December 2026 Asia/Taipei. I checked the local graph export and pinned source declarations. OpenCode’s runtime trace, warning reconciliation and test results remain pending.
