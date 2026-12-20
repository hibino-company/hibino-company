# Claude Code project instructions

## Project
- Repository: `hibino-company/hibino-company`
- App: HIBINO COMPANY, built with Expo, React Native, TypeScript and Expo Router.
- Use the current task's explicitly named working branch. For the home-screen task, use `feature/claude-home-screen`.
- Never work directly on `main` or `integration/staff-home-mvp`.

## Read before changing code
1. `docs/development-rules.md`
2. `docs/design-system.md`
3. `docs/screen-design.md`
4. `docs/home-screen-spec.md`
5. `docs/characters.md`
6. `docs/claude-home-screen-handoff.md` when the task concerns the home screen.

The relevant feature specification and dated decisions take precedence over old prototypes or suggestions. If documents conflict and the latest decision does not resolve it, stop and ask a concise question. Keep decisions, pending items and historical logs distinct.

## Safe working rules
- Before editing, inspect the current branch, working tree, project structure, route files, dependencies and relevant existing components/assets.
- Preserve unrelated changes. Never reset, force-push, rebase shared branches, delete branches/files, or rewrite history.
- Keep changes focused on the requested task. Do not refactor unrelated screens or shared infrastructure.
- Do not change `main` or `integration/staff-home-mvp`; do not merge or open/update/merge a pull request unless the user explicitly asks.
- Do not add dependencies, paid services, API keys, secrets or external data services without approval. Never commit secrets.
- Do not delete assets or components just because they appear unused; check references and report cleanup candidates instead.
- Preserve the original appearance of user-provided characters and assets. Do not redraw, replace or alter character designs without approval.
- Treat unspecified measurements and behavior as provisional; label assumptions and report them.
- Keep mock data clearly identified as mock data. Do not imply persistence, API integration or production readiness when these are not implemented.
- Avoid unrelated changes to navigation, routing, storage and shared components. Explain material risks before making changes that affect them.

## Implementation and verification
- Follow the existing Expo / React Native / TypeScript architecture and naming conventions.
- Prefer reusable, focused components and separate presentation from data/state where practical.
- Run relevant checks available in the repository (at minimum type-check and lint when scripts/tooling support them). Do not claim a check passed unless it was actually run.
- Inspect the final diff for accidental or unrelated changes.
- Report: branch name, files changed, implementation summary, checks actually run and their results, remaining issues, assumptions and any follow-up requiring user approval.

## Git workflow
- Feature work starts from `integration/staff-home-mvp` on a focused `feature/<topic>` branch.
- For this home-screen task, the prepared branch is `feature/claude-home-screen`.
- Commit only task-related changes with a clear message when asked to commit or when the user has explicitly authorized commits.
- The normal review path is feature branch → `integration/staff-home-mvp` → `main`, with review and verification at each stage. Never merge automatically.
