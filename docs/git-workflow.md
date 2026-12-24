# Git workflow

## Start a task

Check the repository root, remote, branch and working tree. Fetch the current
remote state when possible. Continue the active task branch or branch from the
latest main for independent work. Use a short name such as `feat/chain-shot`,
`docs/game-vision` or `fix/restart`. Preserve unrelated local work.

## Save a checkpoint

1. Update the [dev log](dev-log.md) with decisions, evidence and open questions.
2. Review new files and diffs. Exclude credentials, local settings, generated
   caches and unrelated work. Stage explicit paths and inspect the staged diff.
3. Run relevant checks. For the Python scaffold, use Python 3.13+ with the dev
   dependencies, then run `python -m pytest` and `ruff check src tests`.
   For documents, verify local links and check whitespace. Record skipped checks.
4. Commit each coherent change using an English Conventional Commit subject.
   Push the task branch at milestones and before ending a session with completed
   changes. Confirm the remote branch tip equals local HEAD and report any
   remaining local edits. If a push fails, retain the commits and report the gap.

## Review and recovery

Open a draft PR for a reviewable milestone. Include scope, validation and risks.
Keep main unchanged until the owner explicitly approves a merge. Never force-push.
To recover a published checkpoint, fetch the branch in a fresh clone and verify
its commit against the last reported SHA. Uncommitted and ignored files require
separate backups.
