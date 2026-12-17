# 021 · Smart Break Recovery 0.2.0

18 December 2026 · 04 Build · [RUN-025](../model-usage.md) · Owner review pending

The owner authorized finishing the [approved MVP](../../docs/plan.md#release-acceptance) and testing it independently. This extends the earlier [R1–R3 build](019-initial-build.md) through R7. The [manual worksheet](020-manual-checks.md) records the earlier build. Its reset instructions and outstanding trials describe that version. Stage 04 remains open.

## Implementation decisions

- **Start.** The owner’s Chrome traces showed a normal window reporting `focused: false`. In the supported single-window case, the worker now checks for exactly one live packaged popup and exactly one matching normal window when this flag is false. It checks document and window IDs where supplied. The worker still obtains the active tab itself, verifies the page and rejects ambiguous windows. No additional permission. This fallback refines the focus check in the [design](../../docs/design.md). It cannot establish why the desktop focus flag was false.
- **Return.** The worker removes the reference on observed navigation, reload, discard, removal, detachment or replacement. It checks the saved tab ID, window, page state and salted URL digest before and after activating only that tab. A failed check leaves the action available for manual recovery. Unobserved in-page edits and navigation racing browser activation remain limits.
- **Finish.** Return and notification clicks leave the break pending. The first valid confirmation or abandonment wins. Confirmation uses receipt time relative to the original deadline. It replaces the task and target with the break ID and rounded seconds. Cancellation, abandonment and result dismissal leave no break. The setup pass survives.
- **Interface.** Added pending and result actions, keyboard focus management, manual guidance and setup instructions. Changed the suggested Windows shortcut to Ctrl+Shift+Y. Both test profiles reported that binding. The popups render text literally and keep the action out of notifications.

## Results

Used Node 26.15.0 on Windows and separate temporary browser profiles. Chrome was started first. The two real-timer checks overlapped in separate profiles. Both used a synthetic HTTPS response, one normal window, a second tab with an identical URL, host resolution blocked, a simulated setup click and no attached worker inspector during the timed break. These are development checks.

| Observation | Chrome 159.0.8154.59 | Brave 158.1.100.58, Chromium 158.0.8127.42 |
| --- | --- | --- |
| Action and deadline unchanged after 60 seconds, cancellation removed alarm | Passed | Passed |
| One five-minute break with popup closed and another tab active | One matching notice listed | One matching notice listed |
| First read of submitted state after deadline | +1,003 ms | +995 ms |
| Exact return among identical tabs, confirmation scheduled at +42 s | 42 seconds | 42 seconds |
| Simulated false focus flag with real popup and window APIs | Passed after correction | Passed after correction |
| Accelerated expiry, programmatic popup, keyboard controls, dismissal | Passed | Passed |
| Reload, fragment change and restoration, tab closure | Manual guidance and abandonment passed | Manual guidance and abandonment passed |
| Monitored extension HTTP(S) or WebSocket requests | 0 observed | 0 observed |

The timed harness waited 900 ms after detecting the worker before inspecting it. **The offsets measure observation of browser state. Visible banner latency remains unknown.** Window observation during headless tests found no identifiable Windows alert surface. No five-trial visible series was scored. Native notification clicks, OS shortcut activation, the complete desktop keyboard flow and a retest in the owner’s original profile remain unverified. Headless checks exercised Enter and Tab inside the popup. Network observation applies to the attached extension contexts during accelerated runs. Local and sync storage were empty after dismissal.

The timed runs began before the final focus fallback correction and the additional accelerated cases. The scheduling, return and confirmation logic were unchanged. Final accelerated checks ran on the corrected files. They moved the stored deadline back 42 seconds in the disposable fixture, then exercised return, reopening and confirmation. Both final runs displayed 43 seconds including the time spent exercising those controls. The production extension has no shortened timer or test hook.

## Verification and corrections

| Command or check | Observation |
| --- | --- |
| `git status`, `git diff`, `rg`, PowerShell Get-Content, Get-Item, Get-Date and Get-FileHash | Inspected AGENTS.md, the plan and design, build, tests, status and prior evidence. Preserved existing manual records and prototype edits. |
| `node --test tests/build.test.mjs` | 28 passed. The first expanded run had 27 passes and a fixture failure. Restored active-tab state before the fixture started its next break, then asserted that it actually started. |
| `node tests/browser.mjs Chrome` and `node tests/browser.mjs Brave` | Final runs passed. The first Chrome keyboard test needed Enter text in the simulated key event. The first forced-focus runs failed in both browsers because the fallback required a sender document ID. A temporary Chrome probe showed only ID, URL and origin on the sender. The popup context reported window ID −1. Matched the trusted URL against [live popup contexts](https://developer.chrome.com/docs/extensions/reference/api/runtime#method-getContexts) and checked [normal windows](https://developer.chrome.com/docs/extensions/reference/api/windows#method-getAll) without tab enumeration. |
| Same two browser commands with `--timed` | Both passed the 60-second persistence and five-minute wake, exact return, confirmation and cleanup checks described above. |
| Temporary `node --input-type=module - Chrome` probes, popup screenshots and Windows window observation | Checked sender metadata, popup opening and the pending, result and manual views using synthetic content. No user profile or notification settings changed. |
| `apply_patch`, PowerShell append, `node --check`, `git diff --check`, local link and register checks | Checked source syntax, evidence references, historical register bytes and unchanged prototype hashes. Git reported line-ending conversion warnings. |

## Codex usage and files

The owner confirmed GPT -6.3, Extra high and “Finish  building”. Codex used source review, Chrome API references, JavaScript and Markdown editing, controlled-clock tests, isolated browser execution, popup inspection and Windows observation. No third-party dependencies, publication or Git history changes.

Updated extension/manifest.json, worker.js, controller.js, session.js, popup.html, popup.css and popup.js under [extension](../../extension/). Added [target.js](../../extension/target.js) and [browser checks](../../tests/browser.mjs). Expanded [unit tests](../../tests/build.test.mjs). Updated README.md, STATUS.md and evidence/README.md, appended evidence/model-usage.md and added this record.

Release acceptance still requires exactly one visible banner within 0–10 seconds in 5/5 five-minute trials in each browser, with real notification activation. Behavioral effectiveness remains unmeasured.
