# 023 · Smart Break Recovery 0.2.0 browser tests

18 December 2026 · 05 Test · [RUN-026](../model-usage.md) · [Build approval](../04-build/022-closure.md)

**Release acceptance is open.** Both browsers supported the tested recovery flow. Windows did not expose a test banner that Codex could identify and activate. Visible delivery and the complete keyboard demo remain unverified. No change to the [approved R1–R7 criteria](../../docs/plan.md#release-acceptance).

## Scope and environment

The owner approved closing Build and testing Chrome first, then Brave. Chrome checks finished before the first Brave run. Used the same [extension](../../extension/manifest.json) at `679db5b`, Windows NT 10.0.26300 and Node 26.15.0. Each browser process used a disposable profile, synthetic HTTPS work and break tabs, and local responses with host resolution blocked. The fixture loaded the unpacked extension through a private debugging pipe. Each fresh session required its own alert check. No owner profile or notification settings were changed.

| Observation | Google Chrome 159.0.8154.59 | Brave 158.1.100.58, Chromium 158.0.8127.42 |
| --- | --- | --- |
| Desktop setup before simulating a click | Permission granted, one test notice listed, waiting for click | Permission granted, one test notice listed, waiting for click |
| Five-minute **visible** trials scored | None of 5 required | None of 5 required |
| Reopen after 60 seconds, compare saved record, cancel and check alarms | Passed | Passed |
| Real five-minute alarm with controls closed on another tab | One matching notice, submitted at first read +986 ms | One matching notice, submitted at first read +990 ms |
| Exact return and result for confirmation at +42 s | 42 seconds | 42 seconds |
| Accelerated fixture with deadline set 42 s in the past before return | 43 seconds | 43 seconds |
| Desktop shortcut, cancel, restart, return, confirm and dismiss with assisted setup and accelerated expiry | Passed, displayed 24 seconds | Passed on retry, displayed 26 seconds |
| Labeled control states with a solid 3 px keyboard focus outline | 14/14 | 14/14 |
| External HTTP(S) or WebSocket requests seen in monitored extension contexts | 0 | 0 |

Both timed runs found the worker absent shortly before the deadline. The fixture waits 900 ms after detecting the worker at expiry before inspecting state. The offsets above measure when the test read the submitted state. They cannot establish first display time, absence of early delivery or duplicate Windows banners. The accelerated results include time spent on keyboard actions after the fixture changed the deadline.

## What each check established

| ID | Chrome | Brave | Evidence and limits |
| --- | --- | --- | --- |
| R1 · Capture | Passed | Passed | The popup accepted a single character. Popup-to-worker messages accepted trimmed inputs of 1 and 140 Unicode code points, literal markup and 5, 10 and 15 minutes. Blank, 141 code points, 7 minutes and an unsupported blank page produced guidance without a session or alarm. The UI showed the length error on blank submission. |
| R2 · Preserve | Passed in tested cases | Passed in tested cases | The timed run compared the entire record after 60 seconds without the popup or worker inspector. Concurrent starts kept the first action, one ID and one alarm. Cancel removed both the record's current break and its alarm. The subsequent real break ran beyond the canceled deadline. Late canceled alarms were also exercised with a controlled clock. No continuous Windows banner observation. |
| R3 · Prompt | Blocked at native verification | Blocked at native verification | Setup withheld Start without a matching click. Retry replaced the test notice and ignored a stale simulated click. Simulated denial produced guidance and a working retry. The browser notification list cannot establish Windows visibility. |
| R4 · Return | Passed in tested cases | Passed in tested cases | One Return selected the saved tab ID among identical URLs and left the break tab open. Reload, closure, fragment reversal, path or origin change followed by Back, and moving the target to another window removed Return and offered manual recovery. Navigation during lookup was simulated in unit tests. Live tab replacement and a navigation race at activation remain untested. |
| R5 · Restart | Passed in tested cases | Passed in tested cases | Returning and reopening left the reminder pending. Confirmation at +42 seconds met the ±1 second tolerance. Clearing the notice via the browser API left the alert record intact. Two concurrent confirmations returned the same result. Abandonment left no result. Late, premature and stale events used controlled clocks. Native dismissal remains unverified. |
| R6 · Data | Passed in observed scope | Passed in observed scope | The manifest requires only activeTab, storage, alarms and notifications. Source inspection found no content script, history access, page content read or external session transmission. Markup rendered as text. Cancellation and abandonment cleared the current record. Confirmation retained only ID and elapsed seconds. Dismissal reset the form. Local and sync storage were empty at the check. Network monitoring covered attached extension contexts in accelerated runs only. |
| R7 · Keyboard | Partial | Partial | Both desktop browsers opened with Ctrl+Shift+Y. The keyboard sequence below worked after simulated setup. A guide-only install and demo including native alert activation remain open. |

## Reproduction and exceptions

- Ran `node --test tests/build.test.mjs`. All 28 checks passed, with no skips or failures. These are shared unit and controlled-clock checks.
- Ran `node tests/browser.mjs Chrome` and `node tests/browser.mjs Chrome --timed`. The initial sandboxed Chrome launch timed out on `Browser.getVersion`. The same accelerated command passed outside the sandbox. Ran `node tests/browser.mjs Brave --timed` and `node tests/browser.mjs Brave` after Chrome. The [fixture](../../tests/browser.mjs) simulates the setup click even in timed mode. Only the timed main break uses a real five-minute deadline. The three final invalidation cases always advance it.
- Supplemental `node --input-type=module - Chrome` and `- Brave` probes used in-memory variations of that fixture. For boundary and race cases, sent messages from the real packaged popup and compared session storage and alarms. For navigation, used synthetic pages and Back, then checked the saved target, guidance and active page. The initial Chrome navigation probe passed a session string where a tab object was expected, producing a failed Page.navigate command. Correcting the probe and rerunning passed in both browsers.
- A separate probe used Tab and arrow events to check labels and computed focus outlines on setup, retry, permission recovery, the action field, three durations, start, cancel, return, confirm, abandon, dismiss and status reload. Temporarily simulated denied notification access and a session read failure in the disposable worker. Both browsers recovered after restoring the APIs and activating the retry control.
- For desktop checks, removed headless mode and disabled window hiding in the temporary fixture. The first Chrome probe with window hiding still enabled exposed no target window. Inspected only synthetic test windows and looked for a separate notification surface. Popup focus moved back to browser controls during initial attempts. Reopened with the shortcut. The first Brave window lost its popup before the simulated click and was left waiting. Retried in a fresh profile with a shorter wait before simulation.
- In both visible windows, used Tab and Enter to request the test. After the simulated click, entered a one-character action, selected 10 minutes with Right, started with Enter and canceled with Space. Started another task for five minutes, pressed Escape and Ctrl+Tab, then advanced only the disposable session deadline to one second in the past. Reopened with the shortcut, returned with Tab and Enter, reopened again, confirmed and dismissed. Visually checked focus on the task field and Return. The original [Chrome focus rejection](../04-build/020-manual-checks.md) did not recur in the clean Chrome window. Both accelerated runs separately forced the false focus flag and passed.

## Remaining work

1. Verify enabled banners and Do Not Disturb state on an observable desktop. Neither setting was independently verified. Run five sequential five-minute breaks in Chrome, then five in Brave. For each, record the original deadline and first visible time on the same clock, count duplicates and misses, and check the saved action on activation. Require exactly one banner within 0–10 seconds in every trial per browser. No missed or successful visible trial can be inferred from this run.
2. Complete the [guide](../../README.md#try-the-initial-build) in fresh profiles without fixture assistance, including keyboard activation of the native test, native dismissal and pending-state verification. The owner's original Chrome profile was outside the isolated retest.
3. Keep the [paired behavioral comparison](../../docs/plan.md#does-the-reminder-help) separate. Synthetic tasks do not measure a person's restart benefit. Stage 05 remains open for owner review.

## Codex usage and files

The owner confirmed GPT -6.3, High and “Stage 5 Testing”. Codex inspected the plan, design, prior evidence, source and tests, executed Node tests, used Windows Computer Use for keyboard and popup checks, and edited Markdown. Real timers checked persistence and scheduling. Controlled inputs made failure cases repeatable without changing production behavior. The supplemental probes ran in memory and are described above. The checked-in scripts reproduce the baseline suite only.

Updated README.md, STATUS.md, evidence/README.md and the append-only evidence/model-usage.md. Added this record and [022](../04-build/022-closure.md). No extension, dependency, test source or prototype changes were made by this run.
