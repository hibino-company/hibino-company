# Git Branch Strategy

## Status and purpose

- **Decision**: Keep multiple development branches. Do not delete existing branches or rewrite their history as part of routine cleanup.
- **Decision**: Use `hibino-company` as the canonical project/repository name.
- **Purpose**: Keep stable releases, integration work, and feature development separate while preserving a reviewable history.

## Branch roles

| Branch | Role | Rule |
|---|---|---|
| `main` | Stable / release branch | Only merge changes that have been reviewed and verified. Do not develop directly here. |
| `integration/staff-home-mvp` | Current integration branch | Combine feature work and verify it before promotion to `main`. |
| `feature/staff-home-integration` | Existing staff-home feature branch | Keep as the historical/current feature work branch; do not treat it as the permanent integration branch. |
| `feature/<topic>` | Future feature branches | Create from the current integration branch; keep each branch focused on one feature or task. |

## Change flow

1. Create a focused `feature/<topic>` branch from `integration/staff-home-mvp`.
2. Open a pull request from the feature branch into `integration/staff-home-mvp`.
3. Review the diff and run the relevant checks on the integration branch.
4. When the integrated work is ready, open a pull request from `integration/staff-home-mvp` into `main`.
5. Merge only after review and verification.

Do not merge large branch differences blindly. Check the commit and file diffs first, especially when a branch is substantially ahead or behind.

## Record keeping

Use these labels consistently in project documentation:

- **Decision**: A currently agreed rule or specification.
- **Log**: A record of what happened, including the date and the change made. Keep it even when a decision is later revised.
- **Pending**: An unresolved question or item awaiting confirmation.
- **Deprecated**: A former rule or specification retained for historical context; state what replaced it.

When a decision changes, do not silently overwrite history. Add a dated log entry, mark the previous decision as deprecated, and record the new decision and its reason.

## Scope and safeguards

- This document records the branch workflow; it does not itself merge branches or delete history.
- Preserve existing commits and branches unless a separate, explicit decision authorizes a change.
- Keep Notion for discussion, rationale, and planning; keep GitHub documentation and code as the implementation-facing source of truth.
- The repository/package naming convention is `hibino-company`. Expo display name, slug, and URL scheme are separate app-configuration values and should be aligned in a reviewed follow-up change rather than changed implicitly by this branch-policy update.

## Initial record

- **Decision (2026-12-20)**: Adopt the branch roles and feature → integration → main review flow described above.
- **Log (2026-12-20)**: Confirmed the repository currently has `main`, `integration/staff-home-mvp`, and `feature/staff-home-integration`. No existing branch was deleted or rewritten during this documentation change.
- **Pending**: Review the current differences between the three existing branches and decide separately how and when to reconcile them. No automatic merge is authorized by this document.
