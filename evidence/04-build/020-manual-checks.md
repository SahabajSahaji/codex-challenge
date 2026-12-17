# 020 · Manual checks for R1–R3

18 December 2026 · 04 Build · [RUN-018 through RUN-024](../model-usage.md) · **Chrome manual checks in progress**

Use [build 2b4d03d](019-initial-build.md), extension version 0.1.0. Finish Chrome first, then repeat the entire procedure in Brave with the same folder. Allow at least 60 minutes of timers, plus setup and recording. The [approved criteria](../../docs/plan.md#release-acceptance) apply independently to each browser.

## 1. Prepare one browser

| Record before starting | Chrome | Brave |
| --- | --- | --- |
| Date, OS version and time zone | — | — |
| Browser version, plus Chromium version for Brave | 159.0.8154.59 | — |
| Banners, Do Not Disturb and clock used | — | — |
| Setup blocked until click, then retry succeeded | Pass per owner. Extension loaded, dismissal kept Start blocked and clicking the second test unlocked the form. | — |
| R1 cases and any exceptions | Owner reported R1.1–R1.7 passed (7/7), correct 5, 10 and 15 minute options and no unexpected behaviour. | — |
| R2 original action label and deadline, reopened values, cancellation and last time watched | Start blocked by the focus check in the diagnostic run. Persistence and cancellation pending. | — |

1. Use one normal desktop window. Read version numbers from `chrome://version` or `brave://version`. Copy only version numbers, never the full diagnostic page. Use synthetic actions throughout.
2. In `chrome://extensions` or `brave://extensions`, enable **Developer mode** and **Load unpacked**. Select the repository’s **extension** folder. Pin Smart Break Recovery. If already loaded, check the version and use a fresh test session. Reloading clears any active break.
3. Keep the computer awake, the browser running and the service worker inspector closed. Open a fully loaded ordinary HTTPS work page and a second tab. Keep the PC clock visible with seconds. One option is to run this in a small PowerShell window beside the browser. Stop it with Ctrl+C.

```powershell
while ($true) {
    [Console]::Write("`r" + (Get-Date -Format 'HH:mm:ss.fff'))
    Start-Sleep -Milliseconds 50
}
```

## 2. Check the alert gate before entering a task

1. Open the toolbar popup on the work tab. Expect **Check your alerts** or **Enable notifications**. Brave must require its own setup even after Chrome succeeds.
2. For the suppressed-alert check, temporarily silence banners for this browser before sending a test. Leave the test unclicked. Confirm that guidance and retry are available and **Start break** is unavailable. If permission is denied, expect **Check again**. Record the actual screen. OS suppression and a denied browser permission are separate cases.
3. Allow Windows notifications and banners for this browser and turn off Do Not Disturb. Retry. Dismiss one test with its close button. Reopen the popup and verify Start is still unavailable.
4. Send another test, click the body of the newest **Smart Break Recovery · Test** banner, then reopen the extension on the work tab. Expect **Plan a break**. If blocked, record the browser and exact message and pause this browser’s tests. Setup alerts never count toward the five trials.

**RUN-019 · Chrome setup report.** The owner confirmed GPT -6.3, High and “normal dialog”. Recorded the owner’s observations above and prepared the R1 walkthrough. Suppression, denied permission and timed expiry were not reported. Reviewed extension/session.js, updated this worksheet and appended evidence/model-usage.md. Used git status, Get-Content, Get-Item, Get-FileHash, apply_patch, PowerShell append and validation, and git diff --check. Verified the 140-character sample, 141 with X appended, and unchanged prior register bytes. Chrome R1 awaits manual results.

## 3. R1 · Capture a next action

Submit each case with **Start break**. After each rejection, close and reopen the popup to check that no break started. After each accepted case, check the saved text and end time, then **Cancel break** before the next case.

| Input | Expected observation |
| --- | --- |
| Empty, then only spaces | Length guidance and no break |
| One `A` surrounded by spaces, 5 minutes | Counter 1, saved action `A`, end about five minutes ahead |
| One 📝, 10 minutes | Counter 1, intact symbol, end about ten minutes ahead |
| Sample below, 15 minutes | Counter 140, whole action saved, end about fifteen minutes ahead |
| Same sample with one extra `X` at the end | Counter 141, length guidance and no break |
| Valid action on `about:blank` | HTTPS guidance and no break. If the browser prevents opening the popup, record that limitation separately |

Copy only this line for the 140-character case.

```text
12345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890
```

Confirm that only 5, 10 and 15 minutes are offered. Invalid numeric submissions, alarm internals and concurrent requests have separate [automated coverage](../../tests/build.test.mjs). The normal popup cannot independently verify those internal cases.

**RUN-020 · Chrome R1 report.** The owner confirmed GPT -6.3, High and “normal dialog”. Recorded the seven manual passes above and checked the R2 instructions against docs/plan.md and docs/design.md. Used git status, Get-Content, Select-String, Get-Item, Get-FileHash, apply_patch and PowerShell to update this worksheet and append evidence/model-usage.md. No extension changes. Chrome R2 observations are pending.

## 4. R2 · Preserve one break and cancel it

**RUN-021 · Chrome start blocked.** The owner reported “Open the toolbar on a fully loaded, regular HTTPS page in a normal window.” The message persisted on a fully loaded `https://example.com/` in a normal Chrome window. This is a new capture issue after the seven reported R1 passes. No running break was confirmed. Retry in a fresh tab and compare with a second HTTPS origin if needed.

Inspected the manifest, popup, worker, session and controller using git status, git diff, Get-Content and Select-String. A temporary `node --input-type=module -` check simulated the same URL and five-minute action. The baseline started. An unfocused window, missing URL, pending navigation and rejected tab query each produced the reported message before any alarm or break write. All seven tests selected by `node --test --test-name-pattern="R1|R2" tests/build.test.mjs` passed. These simulations cannot identify the cause in the owner’s browser. Used apply_patch and PowerShell file and hash checks to update this worksheet and append the usage register. No extension or permission changes.

**RUN-022 · Second origin.** The owner reported the same rejection in a fresh Chrome tab on `https://example.org/` with `A` and 5 minutes. The issue spans two sites. Its cause remains unknown. R2 persistence and cancellation are still untested in this manual run.

The owner confirmed GPT -6.3, High and “normal dialog”. Used git status, git diff, Get-Content, Get-Item and Get-FileHash to review the current build, extension/controller.js, extension/session.js and the evidence records. Checked Chrome’s [logpoint instructions](https://developer.chrome.com/docs/devtools/javascript/breakpoints#logpoints) and [worker debugging guidance](https://developer.chrome.com/docs/extensions/get-started/tutorial/debug). Proposed temporary logpoints to distinguish the two validation checks from an exception while keeping URLs and actions out of diagnostic output. Inspector-assisted attempts are diagnostic only. No live diagnostics observed yet. Used apply_patch and PowerShell to update this worksheet and append evidence/model-usage.md. No product changes.

**RUN-023 · Focus check identified.** The owner supplied three occurrences of `Window check false false normal` from the line 67 diagnostic. The window type was normal and Chrome reported `focused: false`. That is sufficient to reject the window before the tab query. Why focus was false remains unresolved. Compare the same window while the popup is open and after closing it. Keep the inspector closed for the eventual R2 acceptance check.

The owner confirmed GPT -6.3, High and “normal dialog”. Reviewed extension/worker.js, controller.js, session.js, the approved focus requirement, tests and [Chrome window semantics](https://developer.chrome.com/docs/extensions/reference/api/windows#method-getLastFocused). Used git status, git diff, Get-Content and Select-String. A temporary `node --input-type=module -` simulation with an unfocused normal window reproduced the message with zero tab queries, alarm creates and storage writes. Exercised the proposed delayed focus checks against a mock only. Updated this worksheet and appended the register using apply_patch and PowerShell file and hash checks. No product changes.

**RUN-024 · Delayed focus samples.** The owner reported `undefined`, `Focus 500 false` and `Focus 5000 false`. Both timed reads reported the sampled window unfocused. Popup closure timing was not independently observed. These samples cannot establish continuous focus loss or whether the worker selected the popup’s window. R2 remains blocked.

The owner confirmed GPT -6.3, High and “normal dialog”. Used git status, git diff, Get-Content, Select-String, Get-Item and Get-FileHash to inspect the build and register. Reviewed Chrome’s [extension contexts](https://developer.chrome.com/docs/extensions/reference/api/runtime#type-ExtensionContext) and [window queries](https://developer.chrome.com/docs/extensions/reference/api/windows#method-getAll). A temporary `node --input-type=module -` check passed four mock scenarios for a proposed window comparison, including unavailable popup identity. No live comparison result yet. Updated this worksheet with apply_patch and appended the register using PowerShell. No extension changes.

1. On the HTTPS tab, start a five-minute break with `Write the opening sentence`. Record the action and **Ends at** time including seconds. Close the popup, switch tabs and wait at least 60 seconds.
2. Reopen the toolbar. Check the exact same text and original deadline. There should be no second Start control. Reopen from the other tab to confirm the same break is still shown.
3. Choose **Cancel break** before the deadline. Reopen and check for an empty form. Close it and leave the browser running without another break or reload until at least 30 seconds past the original deadline. Expect no expiry banner or result. Reopen and verify the empty form again. Record any later stray alert too.

## 5. R3 · Five visible expiry trials per browser

Run C1–C5 in Chrome. Then start again at step 1 in Brave and run B1–B5. Use each row ID in the action, for example `C1 Write the opening sentence`.

1. From the HTTPS tab select **5 min** and start. Write down **Ends at** including seconds immediately. Close the popup, activate the other tab and keep it active. Leave the popup, inspector and extension management page alone until the banner appears or the observation window ends.
2. Watch for the first **Break over** banner. Note the PC clock at first appearance, then click the banner body. Check that **Break over** shows the exact saved action for this row. Record click failure separately even if the toolbar reveals the action. The toolbar fallback cannot rescue a missed banner.
3. Watch through at least 30 seconds after the deadline for duplicates or delays. If nothing appeared, record **missed** and count 0 before opening the toolbar for diagnosis. Note any alert first triggered by reopening. A notification-center entry alone does not count as a visible banner.
4. Calculate delay as first visible time minus original deadline, on the same clock. For example, 14:05:03 minus 14:05:00 is about +3 seconds. The popup displays whole seconds. Mark borderline readings near 0 or 10 seconds **uncertain** if precision or reaction time could change the verdict. Keep the original observation.
5. **Pass** requires exactly one visible banner, delay from 0 through 10 seconds inclusive and a click revealing the matching action. Record early, late, duplicate, missed, wrong-action and failed-click outcomes. Keep interrupted or uncertain attempts and label additional attempts separately. Do not replace failures or pool results across browsers.
6. After recording the outcome, close the reminder. Before the next trial, use **Reload** on the extension card in the browser’s extensions page. Return to the work tab, send and click a fresh test and reopen the toolbar. This build stops at the reminder. Refreshing the work page does not reset it.

| ID | Ends at | First banner | Delay (s) | Count | Click showed matching action? | Notes | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C1 | — | — | — | — | — | — | Pending |
| C2 | — | — | — | — | — | — | Pending |
| C3 | — | — | — | — | — | — | Pending |
| C4 | — | — | — | — | — | — | Pending |
| C5 | — | — | — | — | — | — | Pending |
| B1 | — | — | — | — | — | — | Pending |
| B2 | — | — | — | — | — | — | Pending |
| B3 | — | — | — | — | — | — | Pending |
| B4 | — | — | — | — | — | — | Pending |
| B5 | — | — | — | — | — | — | Pending |

**Chrome** — pending, target 5/5. **Brave** — pending, target 5/5. Restore any settings changed for the checks. Report exceptions before changing the design or acceptance target.

## Preparation record

The owner requested a manual walkthrough during Build and confirmed GPT -6.3, High and “it's testing” for this run. Codex reviewed AGENTS.md, README.md, STATUS.md, the plan, design, evidence index, template, register, record 019, extension manifest, popup, controller, session rules and tests. Used repository inspection, PowerShell, Node and Markdown editing. Prepared this worksheet, indexed it in evidence/README.md and appended evidence/model-usage.md. No extension changes or stage transition.

`git status`, `git log -1`, `git rev-parse --short HEAD`, `git diff --name-only HEAD -- extension tests` and PowerShell Get-Content, Get-Item and Get-FileHash established the baseline. Build files matched 2b4d03d. Two unrelated prototype edits were left alone. `node --test tests/build.test.mjs` passed 17/17 simulated checks. No visible notifications were observed in this preparation run. Only the tester can supply the manual observations above.
