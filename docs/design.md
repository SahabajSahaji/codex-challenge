# Smart Break Recovery | Stage 03 design

17 December 2026 · [Approved and closed](../evidence/03-design/018-closure.md) · [Approved MVP and R1–R7](plan.md) · [Design evidence](../evidence/03-design/016-design.md)

**Architecture.** Use a local Manifest V3 extension with one toolbar popup and one event-driven service worker. The browser running the extension schedules the reminder. Only the user can switch back to the work tab or report that work has started. Keep the action inside the extension, including when the screen is locked.

The supported case is one person, one normal desktop window in **Google Chrome (primary)** or **Brave (secondary)**, one break, an awake device and a running browser. Assume a stable system clock. Target Chrome 127+ for [opening the popup from a notification click](https://developer.chrome.com/docs/extensions/reference/api/action#method-openPopup), packaged HTML, CSS and JavaScript, and no third-party dependencies. An unpacked install is the local test route. Release format remains open.

## Browser compatibility

Use one package, manifest, permission set and session model for both browsers. [Brave supports most Chromium extensions](https://support.brave.app/hc/en-us/articles/360017909112-How-can-I-add-extensions-to-Brave). Compatibility with this design still needs testing. Record the Brave release and its Chromium version during testing before proposing a Brave minimum.

Each installation owns its setup check, storage, alarms, notifications and tab IDs. A break started in Chrome cannot target a Brave tab or vice versa. The diagram uses Chrome API names for both browsers. If a required API is missing, block start with guidance. If opening the popup from a notification fails, retain the toolbar recovery path and record the failure for review.

## Architecture and data flow

```mermaid
flowchart LR
    P["Toolbar popup"] -->|Commands| W["Extension service worker"]
    W -->|View for current state| P
    W <-->|One record| S["Chrome session storage"]
    W -->|One deadline| A["Chrome alarm"]
    A -->|Wake worker| W
    W -->|Generic text| N["System notification"]
    N -->|Click opens popup via worker| W
    W <-->|Check identity and activate on request| T["Chrome Tabs API"]
```

- **Popup** collects the next action and duration, displays the deadline or reminder and accepts explicit decisions. It requests a fresh view on open and on state changes. Closing it discards unsaved input. A visible countdown, if shown, derives from the deadline and never drives expiry. [Chrome closes popups on loss of focus](https://developer.chrome.com/docs/extensions/develop/ui/add-popup).
- **Worker** owns all state changes and Chrome side effects. Register [event handlers synchronously](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/events). Serialize commands, alarm events, notification clicks and target changes through one queue. Read the latest record before each operation. The queue orders live work only. [Worker shutdown can erase globals](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle), so neither a background timer nor a global variable can own the break.
- **Session rules** decide which transitions are legal, when the deadline has passed and what result to display. Keep these decisions independent of Chrome calls so tests can supply a clock and simulated failures. No server, content script, page overlay or video integration.

## Permission budget

| Required permission | Use and limit |
| --- | --- |
| [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) | Read the chosen tab's URL after the user invokes the action. Same-origin navigation can retain the grant, so access alone cannot prove identity. |
| [storage](https://developer.chrome.com/docs/extensions/reference/api/storage) | Use only in-memory `storage.session` across popup closes and worker restarts. Keep the default restriction to trusted extension contexts. |
| [alarms](https://developer.chrome.com/docs/extensions/reference/api/alarms) | Schedule one named, one-shot wake-up at the absolute deadline. |
| [notifications](https://developer.chrome.com/docs/extensions/reference/api/notifications) | Check permission, handle clicks and clear notices. Show a setup test separately from the one generic expiry notice per break. Expect a [notification permission warning](https://developer.chrome.com/docs/extensions/reference/permissions-list). |

Declare the toolbar action, worker and [keyboard action](https://developer.chrome.com/docs/extensions/reference/api/commands) in the manifest. [Disable incognito](https://developer.chrome.com/docs/extensions/reference/manifest/incognito). No optional or permanent host permissions, `tabs`, `history`, `webNavigation`, `scripting` or network interception. The [Tabs API](https://developer.chrome.com/docs/extensions/reference/api/tabs#permissions) allows ID-based lookup, events and activation without a blanket grant to read tab URLs. Never query by title or enumerate browsing activity.

## Session contract

Store one versioned record. Use a fresh opaque break ID for each start. Derive the alarm and expiry notification names from it. A separate setup field holds only an outstanding test ID or a passed flag. It expires with the browser session. No task data is needed during setup.

| State | Retained break data | User experience and allowed transitions |
| --- | --- | --- |
| Empty | None | After setup, enter action and duration. Valid **Start break** moves to On break. |
| On break | ID, trimmed action, deadline in epoch milliseconds, target | Show action and original end time. **Cancel** before deadline returns to Empty. Expiry moves to Pending. Reject a second start. |
| Pending | Same fields plus alert status | Show the action and **Return to task**. Return, focus and dismissal leave the session pending. **I've started** moves to Result. **Abandon** goes to Empty without a result. |
| Result | ID and elapsed whole seconds only | Show the restart delay. **Dismiss** returns to Empty. |

The target is the original window ID, tab ID and a per-break salted SHA-256 digest of the exact committed URL, including query and fragment. Use the random break ID as salt. Replace the target with an unavailable marker as soon as it becomes invalid. The digest reduces raw URL exposure but remains sensitive and guessable. Never retain the URL, title, page contents, break destination or a list of visited pages.

The popup sends Start with action and minutes. Later commands carry only the current break ID and the requested operation. The worker returns the state, allowed controls, display fields and any guidance. It keeps target metadata out of responses. A change to session storage tells an open popup to refresh its view.

### 1. Check alerts and start

1. Before taking task input, check [notification permission](https://developer.chrome.com/docs/extensions/reference/api/notifications#method-getPermissionLevel). Denied, unavailable or failed checks block start. Explain how to enable notifications for the current browser in system settings, allow banners and turn off Do Not Disturb, then retry.
2. **R3 setup check.** Once per browser session, let the user send a generic test notice and activate it with mouse or keyboard. Only a matching test click marks setup passed. Dismissal, failure or no click leaves Start unavailable with guidance and a retry that replaces the old test. Reopen the action on the work tab. This adds one setup step because the browser's grant alone cannot establish visible delivery. A test click cannot guarantee future banners.
3. At Start recheck permission, clear setup success on failure and require Empty. Trim input and count 1–140 Unicode code points. Accept only 5, 10 or 15 minutes. Query the active tab in the focused normal window. Require valid IDs, a fully loaded, accessible HTTPS page and no observed pending navigation. Reject restricted, internal or unreadable pages with guidance. The worker obtains the target itself.
4. Set the deadline once from start time plus the chosen minutes. Create and verify the named alarm, then persist On break before acknowledging success. If setup fails, clear any orphan alarm and report failure. If the response is lost, reload state before retrying. There is no second start over a live record.

### 2. Expire once

On worker initialization, remove orphan alarms and notices. On every relevant event, reconcile state and ignore stale IDs. Restore a missing future alarm for the original deadline. An early wake only re-arms. Order cancellation against expiry by worker receipt time. A valid cancellation received before the deadline wins even if processing runs late. At or after the deadline, even if the popup opens first, persist Pending with the alert marked **claimed** before attempting delivery.

Send one generic notice such as “Break over. Open Smart Break Recovery to see your next action.” Use a packaged icon. Record **submitted** or **failed**. A matching click requests the popup in the normal window. If that fails, the toolbar or keyboard action opens the same reminder. Keep the saved action out of OS notification history. Never activate a work tab at expiry.

Storage and notification delivery are separate calls. After interruption a claimed notice has uncertain delivery. Do not retry it automatically or issue another reminder. Show the failure or uncertainty on reopening and keep manual recovery available. A lost alarm cannot repair itself until another event wakes the worker. These cases can fail R3.

### 3. Return safely

Watch [tab changes](https://developer.chrome.com/docs/extensions/reference/api/tabs#event-onUpdated), removal, detachment and replacement. Ignore unrelated IDs before examining metadata. Invalidate the saved target on observed URL change, loading again, discard, removal, detachment or replacement. Treat a reload or observed navigation away and back conservatively. Ignore title and favicon changes.

On **Return to task**, fetch only the saved ID. Require the same normal window, a loaded, accessible tab, no pending navigation and an exact digest match. Activate only that ID via [tabs.update](https://developer.chrome.com/docs/extensions/reference/api/tabs#method-update) with only the active flag. Never supply a URL, reopen a page, select a similar tab or close break content. Recheck after activation. Lookup, comparison or activation failure leads to “Resume manually, then choose I've started, or abandon this break.” Keep that guidance available on reopening.

Chrome's [tab IDs are session-scoped](https://developer.chrome.com/docs/extensions/reference/api/tabs#type-Tab). Validation and activation are separate operations. A concurrent navigation could still become visible. Unobserved changes that restore the exact URL or edits within a page cannot be distinguished reliably. Test these boundaries without reading the page.

### 4. Finish and erase

Accept confirmation only for the current Pending ID. Use the worker's receipt time, subtract the original deadline and round to the nearest second. Reject a pre-deadline confirmation even if queued. A prompt at +8 seconds and confirmation at +42 seconds produces **42 seconds**. Clicking Return is optional and contributes no timestamp.

Serialize cancellation, confirmation, abandonment and dismissal. Check state and ID again before writing. The first valid decision wins. Replace the record to remove the action and target before acknowledging success, clear related alarms and notices, and refresh open controls. Late events cannot resurrect data. On storage failure, report the error and reload before accepting more input. Never claim deletion on a failed write. Unfinished actions can remain until resolved or [session storage is cleared](https://developer.chrome.com/docs/extensions/reference/api/storage) by restart, reload, disable or update. No recovery promise across those boundaries or sleep.

## Interface and privacy checks

Use native labeled controls, logical tab order, visible focus and announced errors. Move focus to the new view's heading after a transition. Explain before Return that the user can reopen the toolbar action after performing the task. Provide an action shortcut and document how to assign it if the browser reports a conflict. Escape closes the popup without changing the session.

Follow [Chrome's extension security guidance](https://developer.chrome.com/docs/extensions/develop/security-privacy/stay-secure). Accept only known messages from the packaged popup, validate sender ID, page URL, fields, state and current ID. Reject caller-supplied targets, deadlines or results. Render action text literally, disable spellcheck and autocomplete for the task field, bundle all assets and restrict extension pages to local resources with connections blocked. No analytics, sync, remote requests or task-bearing logs.

## Verification plan for later stages

These are planned checks. No runtime results exist yet. Use synthetic actions. Run R1–R7 in Chrome first and Brave second. Record browser version, OS and relevant settings for each run. Verify that a setup success in one browser leaves the other untouched. Keep the [approved acceptance table](plan.md#release-acceptance) authoritative.

| ID | Evidence to collect |
| --- | --- |
| R1 | Input boundaries 0, 1, 140 and 141 after trimming, Unicode, all allowed durations, invalid duration and unsupported pages. Invalid submissions leave no break or alarm. |
| R2 | Close controls for 60 seconds with worker inspector closed. Reopen and compare action and deadline. Race two starts, interrupt setup, cancel and observe beyond expiry. |
| R3 | Test denied permission, suppressed setup notice, dismiss, retry and click. With setup complete and another tab active, compare first visible banner time against deadline on the same clock. Require exactly one banner in [0, 10] seconds in **5/5 five-minute trials per browser** with controls closed. Log missed and duplicate alerts. Verify click reveals the action. |
| R4 | Use two identical URLs. Check exact ID activation, then close, reload, change path, fragment or origin, go back, move or replace the target and race navigation against Return. Verify manual guidance and untouched break content. |
| R5 | Simulate early, late, duplicate and stale events. Check dismissal and focus remain pending, +42 seconds reads 42 ±1, double confirmation yields one result and abandonment yields none. |
| R6 | Inspect manifest, extension traffic, storage, notices and cleanup with markup as input. Verify no external session data or retained action or target after each terminal path. Dismiss to an empty form. |
| R7 | From a clean install, follow the release guide using only the keyboard through setup, start, return, confirmation and cancellation. Check labels, focus, errors and reopening. |

**Remaining risk after approval.** [Chrome permits arbitrary alarm delays](https://developer.chrome.com/docs/extensions/reference/api/alarms#method-create). R3 is an empirical release check under the approved conditions. Test it first during Build. If it fails by 20 December, bring the measurements back to the owner before changing the design or target. Behavioral trials remain separate.
