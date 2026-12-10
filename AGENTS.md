# Second Portal -Stage 1 — Coding Agent Operating Contract

## Core Engineering Invariants
1. Read `.appmiracle/blueprint.json` before modifying or creating files.
2. **100% Remote Cloud Execution — NEVER run local Docker, local Postgres, or local dev deployments.**
   - Unit tests MUST mock `packages/api/src/db/pool`; never connect to local database ports.
   - Pushing triggers the target project remote CI/CD pipeline (`cloudbuild.yaml` on GCP).
3. Keep every source file `<= 200` LoC and every function `< 40` LoC (SRP).
4. Export shared DTOs from `packages/common/src/index.ts`; register API routers in `packages/api/src/routes/registry.ts` and UI routes in `packages/web/src/routes/registry.tsx` when present.

## Mandatory Red -> Green TDD & Verification
- Follow strict Red -> Green Jest/RTL TDD on every ticket: write failing tests first, tagged with exact `scenarioId` identifiers from `get_task_spec_bundle`.
- Run `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` before committing.

## Conventional Commits & Mandatory Git Trailers
Every ticket commit MUST use a Conventional Commit subject (`feat(KEY-1): ...` or `fix(KEY-1): ...`) and include these Git trailers in the commit body:
```text
Task-Key: <DISPLAY_ID>
Task-Id: <TASK_UUID>
Project-Id: <PROJECT_UUID>
Sprint-Id: <SPRINT_UUID>
Requirements: <REQ-1,REQ-2>
Bounded-Context: <CONTEXT_NAME>
Aggregate: <AGGREGATE_NAME>
Layer: <foundation|shell|schema|api|ui|e2e>
Story-Points: <FIBONACCI_POINTS>
TDD-Scenarios: <SCN_1,SCN_2>
Checks: typecheck=pass, lint=pass, test=pass, build=pass
Agent-Id: <AGENT_IDENTIFIER>
```

## Strict MCP Error Handling
- NEVER pipe MCP tool responses to `/dev/null` or ignore non-200 HTTP responses.
- Always inspect the JSON-RPC `error` field and `result.isError`; on any error, fail fast and surface the exact message.
