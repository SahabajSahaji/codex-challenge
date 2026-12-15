# 001 · Project initialization

**2026-12-15** · Official lifecycle mapping pending

## Objective and authorization

Inspect the local repository and tools, then establish a reviewable documentation baseline. The owner initially requested read-only inspection and subsequently approved six files under Approval A. Preserve `AGENTS.md`, leave the index empty and stop at initialization.

## Codex usage

| Run | Model | Reasoning effort | Capabilities and purpose |
| --- | --- | --- | --- |
| Initial inspection | Unconfirmed | Unconfirmed | PowerShell and Git for local checks, review of working agreements and proposal of alternatives |
| Approval A | Codex based on GPT-6 per runtime instructions, exact selector unconfirmed | Unconfirmed | Workspace inspection, patch editing and local documentation checks |

The owner's model selection rationale and effort settings were unavailable. No inference was made from task complexity.

## Decisions and files

Separate project status from evidence so readers can find approvals quickly while retaining a history of checks. A single README would reduce upkeep but make individual decisions harder to trace. Defer stage directories until the official names are known.

Inspected the root and [AGENTS.md](../../AGENTS.md). Created [README.md](../../README.md), [STATUS.md](../../STATUS.md), [competition notes](../../docs/competition.md), the [evidence index](../README.md), the [template](../TEMPLATE.md) and this record. No application code, stack selection or dependency changes.

## Inspection results

Commands below are grouped and sanitized. Personal paths and Git identity values are omitted.

| Commands | Observations |
| --- | --- |
| `Get-Location`, `Get-ChildItem -Force`, `Test-Path`, `Get-Content -LiteralPath AGENTS.md`, `Get-Date -Format yyyy-MM-dd` | Root initially contained only Git metadata and the working agreements. Rechecked before editing. |
| `git rev-parse --show-toplevel`, `git --no-optional-locks status --short --branch --untracked-files=all`, `git remote`, `git log -3 --oneline` | Expected root, unborn main branch, untracked AGENTS.md and no remotes. Log failed because no commits existed. |
| `git config --get user.name`, `git config --get user.email` | Both configured. Values suppressed. |
| `$PSVersionTable.PSVersion`, `Get-Command`, version probes for Git, Node.js, npm, Python and ripgrep | PowerShell 7.7.0, Git 2.55.0.windows.1, Node.js 26.15.0, npm 11.21.3, Python 3.13.17 and ripgrep 15.2.0. |
| `dotnet --version`, `dotnet --list-sdks`, `Get-Process` and executable discovery | .NET version check failed and no SDK was listed. Extended version loop did not return a complete result. Java, Docker, curl, SSH, Python launcher and VS Code CLI were detected. GitHub CLI, go.exe and cargo.exe were absent from PATH. |

## Setup verification

- `git ls-files --others --exclude-standard`, `Get-Content`, PowerShell regex matching and `Test-Path` verified all 14 relative links resolved to files. `Measure-Object -Sum` returned 100 for the judging weights.
- The repeated Git status check showed exactly seven untracked files, including the existing AGENTS.md. `git diff --cached --exit-code` returned 0 with no staged changes.

## Review and limitations

The owner granted Approval B for the initial local commit. The sandbox blocked the first `git add` index lock. A permitted retry staged the seven named files. `git diff --cached --stat` confirmed the scope and `git diff --cached --check` reported no whitespace errors. Git warned of future LF to CRLF conversion in the working copy.

The owner approved initialization after the initial local commit. GitHub authentication and Docker engine readiness were not tested during initialization.

### Publication preparation · 2026-12-15

The owner approved public creation and publication, including replacing the unpublished commit's email. Codex verified repository ownership through GitHub and created the public repository in Brave. Repository-local `git config` and `git commit --amend --no-edit --reset-author` produced `8df333a`. Git confirmed unchanged file contents and noreply author and committer addresses. The README, status, brief and evidence records reflect the approved roadmap and start of discovery. Publish only main via `git push -u origin main` and compare the remote tip with local HEAD using `git ls-remote`.

### Official brief review · 2026-12-15

Follow-up verification on the same date used web search and browser inspection. The organizer page confirmed the two stage names and workshop-relative deadline. Google Forms required authentication. No data was entered. Recorded the source in docs/competition.md and the owner's December deadline in STATUS.md.

The owner requested confirmation of all eight stages before problem discovery. Codex used `git --no-optional-locks status --short --branch`, `git ls-files` and `Get-Content` to inspect the clean repository and owner-supplied summary. Public searches using the rubric wording and targeted Drive and Gmail searches yielded no verified organizer brief. A generic lifecycle list would risk misclassifying evidence, so no stage credit was assigned.

Updated STATUS.md, the evidence index and this record. Exact model selector and reasoning effort remain unconfirmed.

The owner then supplied the official text. Codex compared it with the four records using `Get-Content` and checked the working tree with `git --no-optional-locks status --short`. Searches of public sources and Drive did not verify the middle six stages. Updated the [competition brief](../../docs/competition.md), status, index and this record to distinguish the one-month rule from the 30-day estimate and preserve unknown stage names.

### Lifecycle confirmation · 2026-12-15

The owner subsequently supplied all eight stages and confirmed 31 December 2026 as the project deadline. Codex used patch editing to update the same four files. The schedule is a proposal. Initialization remains separate from stage credit. PowerShell `Select-String` checks confirmed the eight names in order in the brief and index and the deadline in the brief and status. `git diff --check` passed. Exact model selection and reasoning effort remain unconfirmed. Stage 01 awaits approval.
