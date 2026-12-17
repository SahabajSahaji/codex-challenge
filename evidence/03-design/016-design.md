# 016 · Smart Break Recovery design

17 December 2026 · 03 Design · [RUN-014](../model-usage.md) · **Awaiting owner review**

The owner authorized design only. The [proposal](../../docs/design.md) describes components, data flow, permissions, session states, cleanup, failure handling and planned verification for all seven [approved requirements](../../docs/plan.md#release-acceptance). No implementation or scope changes were authorized.

## Codex use and decisions

The owner confirmed GPT -6.3 and High for this run because design and architecture form the foundation of the project. Repository inspection established the approved scope and schedule. Official Chrome documentation informed the following trade-offs. Markdown editing and local checks connected the proposal to the review records.

- [Worker shutdown](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle) and [popup closure](https://developer.chrome.com/docs/extensions/develop/ui/add-popup) favor one browser alarm and session storage over a live countdown. [Alarms may be late](https://developer.chrome.com/docs/extensions/reference/api/alarms#method-create). Retain the 5/5 timing test and measure visible delivery.
- [Notification permission](https://developer.chrome.com/docs/extensions/reference/api/notifications#method-getPermissionLevel) indicates a grant. A proposed setup click adds friction but checks that the user can receive and act on an alert. Claiming expiry before sending reduces duplicates at the cost of a possible missed alert after interruption.
- [Temporary tab access](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) and [tab IDs](https://developer.chrome.com/docs/extensions/reference/api/tabs#type-Tab) avoid broad URL access. An exact URL digest and invalidation on observed navigation favor manual recovery over activating an uncertain target. Concurrent navigation remains a risk.

Reviewed AGENTS.md, README.md, STATUS.md, docs/competition.md, docs/plan.md, evidence/README.md, evidence/TEMPLATE.md, evidence/model-usage.md, the Stage 01 closure and Stage 02 planning and closure records. Created docs/design.md and this record. Updated README.md, STATUS.md and evidence/README.md. Appended evidence/model-usage.md.

## Verification

| Command or check | Observation |
| --- | --- |
| git status --short --branch, git ls-files, Get-Content, Get-ChildItem, Get-FileHash | Stage 02 closed. Existing local changes to prototype/app.js and prototype/index.html left intact. |
| Official reference review | The initial research result could not be saved by the tool wrapper. Repeated the lookup and reviewed the references linked in the design. No extension was run. |
| apply_patch, PowerShell file append, git diff --stat and git diff --check | Tracked documentation passed whitespace checks. Git warned about line-ending conversion in README.md and STATUS.md. |
| PowerShell Get-Content, Get-Item, Test-Path, table and whitespace checks | All 56 local references across six files resolved. No trailing whitespace. The design verification table matches R1–R7 by ID. This checks coverage, not product behavior. |
| SHA-256 comparisons and register checks | The original register bytes and both prototype file hashes were unchanged. Found 14 sequential run IDs and ten fields on the new row. |

## Review

The owner still needs to review the architecture, proposed Chrome minimum, setup flow, permission set and return behavior before Build. No application tests or timing trials ran. Alert delivery, keyboard accessibility, tab recovery and behavioral effectiveness remain unverified.
