---
description: Claim, implement, build-verify, and complete exactly one task for Second Portal -Stage 1
---

# /next-task — Single-Ticket Build-Gated Delivery (second-portal-stage-1)

1. Ensure you are on the active sprint branch (`sprint/<N>`).
2. Call `get_next_todo` with `{ "project_id": "<PROJECT_ID>", "claim": true, "agent_id": "<AGENT_ID>" }` (never pipe output to `/dev/null`; inspect `error` and `isError`). If `task` is `null`, report `active_sprint_id` and `sprint_complete` and STOP.
3. Call `get_task_spec_bundle` for `task.id`. Execute strict Red -> Green Jest/RTL TDD tagged with exact `scenarioId`s, keeping files `<= 200` LoC, functions `< 40` LoC, and mocking `db/pool`.
4. Run `npm run typecheck && npm run lint && npm test && npm run build`. Commit with Conventional Commit + mandatory Git trailers (`Task-Key`, `Task-Id`, `Project-Id`, `Sprint-Id`, `Requirements`, `Bounded-Context`, `Aggregate`, `Layer`, `Story-Points`, `TDD-Scenarios`, `Checks`, `Agent-Id`) and push while `In Progress`.
5. Poll `get_project_builds` by `commit_sha` until terminal state. On `FAILURE`, call `get_build_logs` for at most **1** targeted auto-fix retry; on a 2nd failure, halt immediately and print `HUMAN INTERVENTION REQUIRED` with the `build_id` and log tail.
6. On `SUCCESS`, call `verify_task_completion`, then `update_task_status` (`status: "Done"`), print a concise completion summary, and **STOP** (do not claim a second task).
