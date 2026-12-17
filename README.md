# Codex Challenge

This 30-day solo engineering project aims to solve a validated real-world problem and document how Codex contributes across eight software development lifecycle stages.

**Smart Break Recovery** aims to help people resume their intended work after a planned digital break. The owner [closed Stage 01](evidence/01-understand/013-closure.md), approved the [Stage 02 plan](docs/plan.md) and [Stage 03 design](docs/design.md), and [closed Build](evidence/04-build/022-closure.md). [Stage 05 testing](evidence/05-test/023-browser-tests.md) is in progress for Chrome (primary) and Brave (secondary). The webcam prototype belongs to an earlier, closed candidate.

## Try the initial build

The [unpacked extension](extension/manifest.json) now covers R1–R7. Use one normal desktop window in Chrome or Brave and a synthetic task for testing. No build step, account or third-party dependencies are required.

1. In Chrome 127+ open `chrome://extensions`. In Brave use `brave://extensions`. Enable Developer mode, choose **Load unpacked** and select the repository’s **extension** folder. If you already loaded the earlier build, finish any current break first and use **Reload** on the extension card. Check that the version is **0.2.0**.
2. Allow notification banners for this browser and turn off Do Not Disturb. On a fully loaded HTTPS work page, open **Smart Break Recovery** from the toolbar. Send the test alert, activate the newest alert, then reopen the extension on the work tab. Each browser session needs its own check.
3. Enter a next action of 1–140 Unicode code points after trimming. Select 5, 10 or 15 minutes and choose **Start break**. Keep the browser running and the device awake. Close the popup and switch tabs. Reopen to see the original end time or cancel before expiry.
4. At expiry, activate **Break over** or open the popup to read your action. **Return to task** selects the original tab only if it still passes the identity checks. If you closed, reloaded or navigated that tab, resume manually. The extension leaves the break tab open.
5. Do the first work action. Reopen the popup and choose **I've started**. The delay is measured from the original deadline to confirmation, rounded to the nearest second. **Dismiss** clears the result. **Abandon break** ends a pending break without measuring it. You can start another break without reloading.

**Keyboard.** Open the popup with **Ctrl+Shift+Y** on Windows. Check or change the shortcut for **Activate the extension** at `chrome://extensions/shortcuts` or `brave://extensions/shortcuts`. Use Tab and Shift+Tab to move, arrows to select minutes and Enter or Space on buttons. Escape closes the popup and discards unsaved input. Use your system’s notification controls to activate the test alert.

**Session limits.** The action and a salted URL digest stay in memory in this browser until cancellation, confirmation, abandonment or session reset. A lost target drops its reference. Confirmation retains only a break ID and elapsed seconds until dismissal. Browser restart, extension reload, disable or update can clear the session. Sleep and delayed or suppressed notifications can affect delivery.

### Developer checks

From the repository root with Node 26, run `node --test tests/build.test.mjs`. For local integration checks on Windows with both browsers installed in Program Files, run these separately.

```powershell
node tests/browser.mjs Chrome
node tests/browser.mjs Brave
```

The browser checks use temporary headless profiles, synthetic HTTPS pages and a simulated test click. The default run exercises the focus fallback and advances the stored deadline in the disposable fixture. Add `--timed` to use a 60-second persistence check followed by a real five-minute alarm and confirmation at +42 seconds. The final invalidation case uses an accelerated deadline in both modes. See [build verification](evidence/04-build/021-complete-build.md) for limits on visible notification testing.

To remove the extension, choose **Remove** on its extensions page.

## Project guide

- [Project status](STATUS.md) tracks milestones and owner approvals.
- [Competition brief](docs/competition.md) summarizes the supplied criteria and open questions.
- [Codex Evidence Pack](evidence/README.md) links decisions to verification results.
- [Working agreements](AGENTS.md) define engineering, security and review practices.
