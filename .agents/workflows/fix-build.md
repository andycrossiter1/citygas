---
description: Diagnose and repair the latest failed Cloud Build for Second Portal -Stage 1
---

# /fix-build — Remote Cloud Build Diagnosis & Fix (second-portal-stage-1)

1. Call `get_project_builds` for `<PROJECT_ID>` (inspect `error` and `isError`; never suppress output) and identify the latest `FAILURE` build.
2. Call `get_build_logs` with `project_id`, `build_id`, `location`, and `tail: 80` to read the exact failure output or pre-flight `statusDetail`.
3. Diagnose the root cause (never apply workarounds; preserve `<= 200` LoC/file, `< 40` LoC/fn, and mocked `db/pool` in tests).
4. Apply the minimal targeted fix and add/update a Jest unit test preventing regression.
5. Run `npm run typecheck && npm run lint && npm test && npm run build`, commit with Conventional Commit (`fix(...): ...`) and Git trailers, and push to the active branch.
6. Poll `get_project_builds` for the new `commit_sha` until it reaches `SUCCESS` (or report `HUMAN INTERVENTION REQUIRED` with the new `build_id` and log tail if it fails again).
