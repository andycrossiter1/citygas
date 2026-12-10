---
description: Execute the active sprint for Second Portal -Stage 1 on a single Sprint Integration Branch until sprint completion
---

# /next-sprint — Autonomous Build-Gated Sprint Loop (second-portal-stage-1)

1. **Branch Setup:** Create or check out the single Sprint Integration Branch `sprint/<N>` from `main`. Never merge directly to `main` during the sprint loop.
2. **Claim 1 Task:** Call `get_next_todo` with `{ "project_id": "<PROJECT_ID>", "claim": true, "agent_id": "<AGENT_ID>" }`. Inspect JSON-RPC `error` / `isError` and fail fast on error.
   - If `task` is `null` and `sprint_complete` is `true`, exit the loop and proceed to Step 7.
   - If `task` is `null` and `sprint_complete` is `false` (remaining `In Progress` or blocked work), stop and report `active_sprint_id` and remaining counts.
3. **Spec & Red -> Green TDD:** Call `get_task_spec_bundle` for `task.id`. Write failing Jest/RTL tests tagged with every `scenarioId`, then implement modular code (`<= 200` LoC/file, `< 40` LoC/fn, mocking `db/pool`) until `npm run typecheck && npm run lint && npm test && npm run build` pass.
4. **Commit & Push While `In Progress`:** Commit with Conventional Commit + all 12 Git trailers (`Task-Key`, `Task-Id`, `Project-Id`, `Sprint-Id`, `Requirements`, `Bounded-Context`, `Aggregate`, `Layer`, `Story-Points`, `TDD-Scenarios`, `Checks`, `Agent-Id`) and push `sprint/<N>` while the ticket remains `In Progress`.
5. **Build-Gated CI Verification:** Poll `get_project_builds` (filtering by `commit_sha`) until a terminal state (`SUCCESS` or `FAILURE`).
   - On `FAILURE`: call `get_build_logs`, apply at most **1** targeted auto-fix commit, re-run local checks, push, and re-poll `get_project_builds`.
   - On a **2nd** consecutive `FAILURE`: HALT immediately and print `HUMAN INTERVENTION REQUIRED` with the failing `build_id` and log tail.
6. **DoD Verify & Complete:** On `SUCCESS`, call `verify_task_completion` with the passing commit SHA, check results, `scenarioId` TDD outcomes, and walkthrough, then call `update_task_status` with `status: "Done"`. Loop back to Step 2.
7. **Consolidated Sprint Release PR (`sprint/<N>` -> `main`):** Open ONE Sprint Release PR structured as a **Sprint Delivery, RTM & Commercial Sign-Off Dossier**:
   1. **Executive & Commercial Sign-Off Summary:** Sprint goal, delivered Story Points / Work Units, Staging URL, QA coverage & Jest suite delta.
   2. **Requirements Traceability Matrix (`REQ-*`):** Table mapping `Requirement -> Task Key -> Commit SHA -> Passing Gherkin scenarioIds -> Test File`.
   3. **DDD & Architecture Change Log:** Bounded Contexts, Aggregates, SQL Migrations, API Endpoints, and UI Routes.
   4. **Red-Zone Change Control Checklist:** Explicit file list for `auth`, `migrations`, `IAM`, `Dockerfile`, and `cloudbuild.yaml`.
   - Pause for human smoke testing and manual PR merge.
