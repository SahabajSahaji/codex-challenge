# 019 · Smart Break Recovery initial build

17 December 2026 · 04 Build · [RUN-017](../model-usage.md) · Awaiting owner review

## Scope

The owner authorized [R1–R3](../../docs/plan.md#release-acceptance) under the [approved design](../../docs/design.md) for Chrome first and Brave second. Capture an action on the current HTTPS tab, keep one cancellable break across popup closure and prompt once at expiry. No R4–R7 work, release or stage transition was authorized.

## Codex use and decisions

The owner supplied **GPT -6.3**, **Extra High** and the rationale **Build Section** for this run. Repository inspection established scope and the pre-existing prototype edits. Reviewed Chrome references for [temporary tab access](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab), [messaging](https://developer.chrome.com/docs/extensions/develop/concepts/messaging), [alarms](https://developer.chrome.com/docs/extensions/reference/api/alarms), [notifications](https://developer.chrome.com/docs/extensions/reference/api/notifications) and [popup opening](https://developer.chrome.com/docs/extensions/reference/api/action#method-openPopup). Used code editing, PowerShell, Node tests, isolated headless browser checks and popup screenshot inspection.

- One dependency-free Manifest V3 package uses the four approved permissions. The worker captures the focused tab and retains its IDs and a salted digest of the exact committed URL. Only display fields and the running break ID go to the popup.
- Session storage owns the record. A serialized queue compares receipt time with the original deadline, including when processing a cancellation takes longer. One verified browser alarm wakes the worker while the controls are closed. Worker initialization cleans up orphan resources and repairs missing future alarms.
- A permission check and matching test click gate input. At expiry the worker persists a claim before requesting a generic alert. A crash can leave delivery uncertain. Retrying could duplicate an alert, so the reminder remains accessible from the toolbar without another send.
- This increment stops at the saved action. After expiry, a fresh test requires reloading the unpacked extension, which also resets setup. No return, restart measurement, confirmation or abandonment is available.

## Files

Read AGENTS.md, README.md, STATUS.md, docs/competition.md, docs/plan.md, docs/design.md, the evidence index, template, usage register and design records 016–018. Added extension/manifest.json, icon.png, worker.js, controller.js, session.js, popup.html, popup.css and popup.js under [extension](../../extension/), plus [tests/build.test.mjs](../../tests/build.test.mjs) and this record. Updated [README.md](../../README.md#try-the-initial-build), [STATUS.md](../../STATUS.md), [evidence/README.md](../README.md) and appended the usage register.

## Verification

| Sanitized command or check | Observed result and limits |
| --- | --- |
| `git status --short --branch`, `git ls-files --eol`, `git diff --stat`, `rg --files`, PowerShell Get-Location, Get-ChildItem, Get-Content, Get-Item, Get-Command, Get-Date and Get-FileHash | Stage 03 was closed. Chrome and Brave were installed. Two local webcam prototype edits predated this task. |
| `apply_patch`, PowerShell System.Drawing and file append | Created application, local PNG icon, tests and documentation. No package install or build step. |
| `node --version`, `node --check` on extension scripts, PowerShell ConvertFrom-Json and `node --test tests/build.test.mjs` | Node 26.15.0. Scripts and manifest parsed. 17 tests passed using synthetic input, simulated browser APIs and a controlled clock. |
| R1 simulated checks | Boundaries after trimming, Unicode, durations, active tab and window restrictions, malformed requests, unknown sources, alarm and storage failures. Rejected starts left no active break or alarm. |
| R2 simulated checks | Two concurrent starts preserved the first. Reopening after a simulated worker restart retained the original action and deadline. A pre-deadline cancellation won despite late processing, a failed cancellation kept the record and a stale wake after cancellation produced no alert. |
| R3 simulated checks | Denied or unavailable permission, missing API, failed send, unclicked, closed and replaced tests, stale clicks, failed and successful alarm repair, early and duplicate wakes, popup-first expiry, exact deadline, failed popup opening and interrupted delivery. A failed claim prevented sending. Only one expiry submission was attempted in the duplicate-event cases. |
| `git diff`, `git diff --check`, PowerShell Select-String, Test-Path and SHA-256 comparisons | 71 local references resolved. No whitespace errors. Git warned about line-ending conversion. All 17 run IDs sequential, ten fields in RUN-017. Historical register bytes and both prototype hashes unchanged. |

### Headless browser observations

Windows NT 10.0.26300.0. Temporary Node checks ran with `node --input-type=module - Chrome` and then `node --input-type=module - Brave`. Each used a separate disposable profile, headless mode and a local DevTools pipe with extension testing enabled. [DevTools extension commands](https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/pdl/domains/Extensions.pdl) loaded the unpacked folder and triggered the toolbar action. A local response supplied a synthetic HTTPS work tab with host resolution disabled. The harness was temporary and is separate from the checked-in Node tests.

Both browsers required setup independently and accepted the test notification request. **The matching setup click was simulated** by invoking the packaged controller with the outstanding test ID in the disposable popup. No OS setting was changed. Blank and 141-character actions and an unsupported page were refused. Both accepted a trimmed five-minute task, one code point for 10 minutes and 140 supplementary Unicode characters for 15 minutes. The popup screenshots showed small default body text. Adjusted font inheritance and rechecked setup, form and running screens in both browsers.

For the combined R2 and R3 checks, the harness closed the popup for over 60 seconds, compared the saved record on reopening, cancelled, verified no alarm, then started a new five-minute break. It activated a different tab and kept the popup and worker inspector closed. In both browsers no worker was visible at a sample 12 seconds after the cancelled deadline or 750 ms before the new deadline. These samples cannot rule out a transient alert. The popup text and font adjustments did not change the worker or scheduling code.

The harness first observed a worker target 17 ms after the new deadline in Chrome and 19 ms after it in Brave. Both reads failed with `chrome is not defined` immediately after attachment. Those samples measure target discovery only. Repeated the five-minute wake check with a fresh profile per browser, waiting for the worker APIs before reading storage and reopening the popup separately.

| Browser | R2 observation | R3 headless observation |
| --- | --- | --- |
| Chrome 159.0.8154.59 | Record unchanged after 60 seconds. Cancellation removed the alarm. | On repeat, worker target observed at +128 ms and submitted status observed at +1,040 ms. One matching notification listed. Reopening showed the saved action. |
| Brave (Windows product version 158.1.100.58), Chromium 158.0.8127.42 | Record unchanged after 60 seconds. Cancellation removed the alarm. | On repeat, worker target observed at +31 ms and submitted status observed at +941 ms. One matching notification listed. Reopening showed the saved action. |

Offsets are relative to the stored deadline. The harness intentionally waited 900 ms after detecting the worker before attaching on the repeat runs. Submission offsets describe when the status was read. They cannot be used to compare browsers or score banner delivery.

### Verification limits and recovery

The first sandboxed browser run timed out before reporting its version. Isolated headless execution outside that sandbox succeeded. Initial harness runs used a page target for a command requiring a tab target, an unsupported storage inspection context and a premature DOM query. An early Chrome run stopped after cancellation during storage inspection. Switched to the tab target, waited for the form and read storage from the extension context. Some Chrome runs logged GPU shutdown diagnostics. The temporary screenshot path also differed between environments. Checked the actual output directory and inspected the rendered popups.

## Review

**Visible R3 trials remain outstanding in both browsers.** Headless API submission cannot establish banner visibility, timing, duplicate display or real notification activation. With alert banners enabled, Do Not Disturb off, the browser running and the device awake, measure first visible delivery against the original deadline on the same clock. Require exactly one banner in [0, 10] seconds in 5/5 five-minute trials per browser, controls closed and another tab active. Verify a real click reveals the saved action. Record misses and duplicates separately. Bring failures back to the owner before changing any target. Stage 04 stays open and R4–R7 remain deferred.
