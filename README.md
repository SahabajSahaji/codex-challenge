# Codex Challenge

This 30-day solo engineering project aims to solve a validated real-world problem and document how Codex contributes across eight software development lifecycle stages.

**Smart Break Recovery** aims to help people resume their intended work after a planned digital break. The owner [closed Stage 01](evidence/01-understand/013-closure.md), approved the [Stage 02 plan](docs/plan.md) and [Stage 03 design](docs/design.md), and [closed Design](evidence/03-design/018-closure.md). Stage 04 is in progress for Chrome (primary) and Brave (secondary). The webcam prototype belongs to an earlier, closed candidate.

## Try the initial build

The [unpacked extension](extension/manifest.json) implements R1–R3 only. Use a synthetic task in one normal desktop window. No build step or dependencies are required.

1. In Chrome 127+ open `chrome://extensions`. In Brave use `brave://extensions`. Enable Developer mode, choose **Load unpacked** and select the repository’s **extension** folder.
2. On a fully loaded HTTPS work page, open **Smart Break Recovery** from the toolbar. Send the test alert, click it, then reopen the extension on the work tab. Each browser session needs its own check. If the suggested **Alt+Shift+B** shortcut conflicts, assign the toolbar action in the browser’s extension shortcuts page.
3. Enter a next action of 1–140 Unicode code points after trimming. Select 5, 10 or 15 minutes and choose **Start break**. Keep the browser running and the device awake. Close the popup and switch tabs. Reopen to see the original end time or cancel before expiry.
4. At expiry, click the generic alert or open the toolbar popup to read your action. The extension leaves the active tab alone.

**This build ends at the reminder.** The action remains in session storage after expiry. To try another break after expiry, reload the unpacked extension from the extensions page. This clears the whole test session, including alert setup. R4–R7 remain deferred.

Run `node --test tests/build.test.mjs` from the repository root with Node 26 for the simulated checks. See the [Build evidence](evidence/04-build/019-initial-build.md) for browser observations and outstanding visible-alert trials.

## Project guide

- [Project status](STATUS.md) tracks milestones and owner approvals.
- [Competition brief](docs/competition.md) summarizes the supplied criteria and open questions.
- [Codex Evidence Pack](evidence/README.md) links decisions to verification results.
- [Working agreements](AGENTS.md) define engineering, security and review practices.
