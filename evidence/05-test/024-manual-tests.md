# 024 · Manual notification and keyboard tests

18 December 2026 · 05 Test · Smart Break Recovery 0.2.0 · [RUN-027](../model-usage.md)

The owner requested guided manual verification of [R3 and R7](../../docs/plan.md#release-acceptance) in Chrome first, then Brave. Record owner observations separately from [assisted checks](023-browser-tests.md). No earlier run counts toward the visible trials.

## Method

- Use the [install guide](../../README.md#try-the-initial-build) in a clean profile. Record the browser and extension versions, banner settings, Do Not Disturb state and native test activation. Use synthetic actions only.
- R7 requires a fresh-install demo and keyboard-only start, cancellation, return and confirmation. Check labels and visible focus throughout. Record any assistance or failed attempts. A canceled break and the setup notice do not count toward R3.
- R3 requires five five-minute trials per browser with the popup closed and another tab active. Record the displayed deadline and first visible banner time to the second on the same clock, count alerts and verify the saved action on opening. Require one alert, neither early nor more than ten seconds late, in all five. Retain misses, duplicates, uncertain timing and retests separately.

## Progress

| Browser | Setup | R3 visible trials | R7 keyboard demo |
| --- | --- | --- | --- |
| Chrome 159.0.8154.59 | Fresh install of 0.2.0, Windows settings and native test activation confirmed. | Trial 1 unscored, three fields pending | Setup, start, cancellation and reminder activation passed. Return and confirmation pending. |
| Brave | Not started | None recorded | Pending |

## Chrome observations

1. The owner reported Chrome 159.0.8154.59 and a fresh profile. This meets the manifest minimum of Chrome 127.
2. Verified the local extension folder and manifest version 0.2.0 against the guide. The owner confirmed Smart Break Recovery 0.2.0 installed and enabled in the fresh profile with no installation errors.
3. The owner confirmed Windows notifications, Chrome notifications, banners and notification center entries were enabled. Do Not Disturb was off. No settings needed changing.
4. The owner reported that Ctrl+Shift+Y opened the popup, the blue focus outline was clearly visible and the Windows test notification appeared. No unexpected behavior was reported. This was a setup notice, excluded from the five R3 trials.
5. The owner activated the Windows test notification by keyboard and confirmed that the Plan a break form appeared as expected, including the empty field, 0 / 140 counter, three duration choices and Start break button. No difficulties reported.
6. The owner confirmed the ten-minute keyboard start showed the correct action and end time. Cancellation restored the empty form as expected. All controls encountered had visible focus indicators and readable labels. The canceled break is excluded from R3.

### Chrome five-minute trials

| Trial | Deadline | First visible | Observed delay | Count | Popup stayed closed | Other tab active at expiry | Keyboard activation | Correct action | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 4:39:59 | 4:39:59 | 0 s at clock precision | Unconfirmed | Unconfirmed | Unconfirmed | Yes | Yes | Unscored |

The owner reported no unexpected behavior in trial 1. Three fields were blank.

## Run notes

RUN-027 · Owner confirmed GPT -6.3, Medium and “Testing”. Codex reviewed the plan, guide, status, register and prior evidence, prepared the log and requested the Chrome baseline. Used git status, Get-Content, Select-String, Get-Date and apply_patch. Added this log, updated evidence/README.md and appended evidence/model-usage.md. No product changes. The desktop observations must come from the tester.
