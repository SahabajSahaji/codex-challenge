# Smart Break Recovery | Stage 02 plan

17 December 2026 · [Original approval](../evidence/02-plan/015-closure.md) · [Browser scope amendment](../evidence/03-design/017-browsers.md) · [Stage 01 decision](../evidence/01-understand/013-closure.md) · [Schedule](competition.md)

## The smallest useful release

A student or developer leaves a browser task for a short video break. When the timer rings, they may still need to remember where they were and decide what to do first. Our hypothesis is that bringing back the chosen tab and a concrete next action shortens that delay. [Discovery](../evidence/01-understand/012-comparison.md) found overlapping tools. The benefit remains untested.

**Proposed demo** — On a draft report, save “Write the first sentence under Results” and start a five-minute break. Switch to a video. At expiry, see the saved action, choose **Return to task**, write the sentence, then select **I’ve started**. If that last step happens 42 seconds after expiry, the result reads **42 seconds**. Returning to the tab alone leaves the session unconfirmed.

**Google Chrome is the primary desktop browser. Brave is secondary.** Target one locally installable extension for one person, one normal window and one active break in the chosen browser. Start and finish in the same browser and profile. Keep that browser running and the device awake. The user chooses their own break content in another tab. A deliberate return avoids stealing focus. A plain timer cannot restore the chosen tab, while controlling video sites would add integration risk within five build days.

Defer automatic pausing, blocking, repeated reminders, snoozing, multi-session history, dashboards, accounts, sync, mobile, browsers beyond Chrome and Brave and store publication. No guarantee across browser restarts or device sleep. The [approved design](design.md) covers architecture, permissions and dependencies. Release format remains open.

## Release acceptance

The owner approved R1–R7. Verification is pending. Run R1–R7 first in Chrome and then in Brave using the same build. Record versions and results separately with alerts enabled unless testing failure. R3 requires 5/5 trials in each browser, with no pooling. Use synthetic tasks. Each row must pass before release or go back to the owner for a scope decision.

| ID | Requirement | Observable pass condition |
| --- | --- | --- |
| R1 | Capture intent from the current work tab | On a regular HTTPS page, accept a trimmed 1–140 character action and 5, 10 or 15 minutes. Reject blank, 141 characters, unsupported duration or unsupported page with guidance and no session. |
| R2 | Preserve one break | Close and reopen the controls after 60 seconds. The action and original deadline remain unchanged. A second start cannot overwrite them. Cancel clears the session and produces no later alert or result. |
| R3 | Prompt at expiry | With controls closed and another tab active, show one alert per break, never early and within 10 seconds of the deadline in 5/5 five-minute trials. Opening the reminder shows the saved action. If alerts are unavailable at setup, explain how to enable them and prevent a silent start. |
| R4 | Return safely | One return command from the reminder selects the original unchanged tab, even with two similar tabs open. Closing or navigating the target produces guidance to resume manually or end the session. Never redirect an unrelated tab or close break content. |
| R5 | Measure explicit restart | Alert dismissal and tab focus leave the session pending. After expiry, accept one explicit confirmation or abandonment. Confirmation at deadline +42 s displays 42 s (±1 s) even if the alert arrived late. Abandonment shows no restart time. Repeated input cannot create another result. |
| R6 | Protect task data | Review permissions, stored data and network activity during a full cycle. No browsing history collection, page content reads or external transmission of session data. Render markup as text. Clear the action and tab reference on cancellation, confirmation or abandonment. Dismissing the result returns to an empty start screen. |
| R7 | Make the flow usable | Complete start, return, confirmation and cancellation with keyboard alone. Every control has a visible focus indication and a readable label. A fresh installation following the release guide completes the demo without developer intervention. |

## Does the reminder help?

Separate the product checks from the behavioral question. Use Chrome throughout the behavioral comparison to keep the browser constant. On 24–25 December, aim for three paired solo trials using comparable work tasks, five-minute video breaks and alternating order within pairs. Compare an ordinary timer with the MVP. Decide the first work action before each break. For both conditions use the same external clock to record the scheduled end and the moment the tester reports performing that action. Check the MVP readout separately.

Count each trial with no reported start within five minutes as abandoned, including explicit exits. Log technical failures separately and keep all attempts in the totals. Report counts by condition and median delay for completed trials. A promising signal requires three complete pairs, a lower MVP median and no additional abandonments. Report incomplete or mixed results plainly. This small self-report exercise cannot establish lasting effectiveness. Keep only anonymous timings, conditions and outcomes in evidence.

## Milestones and decision points

15 calendar dates remain including 17 and 31 December. The [approved roadmap](competition.md#project-lifecycle) reserves five days for Build. These are targets subject to owner approval at every stage boundary.

| December 2026 | Stage | Exit evidence |
| --- | --- | --- |
| 17 | 02 Plan | Owner approved the Chrome extension direction, scope, R1–R7 and schedule. |
| 18 | 03 Design | Review session states, alert feasibility, safe tab identification, minimal permissions, data lifetime and test approach. Resolve any infeasible target before Build. |
| 19–20 | 04 Build | Demonstrate R1–R3 in Chrome and check the same closed-controls alert flow in Brave. |
| 21–22 | 04 Build | Demonstrate return, missing tab, confirmation and abandonment (R4–R5). |
| 23 | 04 Build | Check privacy and keyboard flow, run the complete demo and freeze scope (R6–R7). |
| 24–25 | 05 Test | Record R1–R7, failures and retests per browser. Allow at least 50 minutes for ten sequential five-minute alert trials, plus setup and separate behavioral trials. |
| 26 | 06 Review | Review correctness, permissions, sensitive data and unresolved defects. Hold release for failed requirements. |
| 27 | 07 Deploy | Verify an owner-approved runnable release from a clean install in each browser with setup and removal instructions. |
| 28 | 08 Automate | Demonstrate a repeatable release check with passing and failing cases. Document maintenance steps. |
| 29 | Readiness | Verify public repository, release access, all eight evidence links, model register and submission requirements. |
| 30–31 | Reserve | Correct issues, recheck and submit by the confirmed cutoff. |

If the closed-controls alert fails by 20 December, prioritize that failure over polish. Seek owner approval before switching to a visible timer or changing any acceptance target. Preserve testing and review time. Confirm the submission cutoff, time zone and accepted release formats as early as possible. The [competition brief](competition.md#open-questions) leaves these unresolved.
