import { createController } from "./controller.js";
import { validCommand } from "./session.js";

const dispatch = createController(chrome);

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== chrome.runtime.id || sender.url !== chrome.runtime.getURL("popup.html") ||
      sender.tab || !validCommand(message)) {
    reply({ state: "error", error: "Unsupported request. Reopen the toolbar popup." });
    return false;
  }
  // Keep the channel open for Chrome versions without promise-based replies.
  dispatch(message).then(reply);
  return true;
});

chrome.alarms?.onAlarm?.addListener(({ name }) => dispatch({ type: "alarm", name }));
chrome.notifications?.onClicked?.addListener(id => dispatch({ type: "click", id }));
chrome.notifications?.onClosed?.addListener(id => dispatch({ type: "closed", id }));
chrome.runtime.onStartup.addListener(() => dispatch({ type: "init" }));

// Also reconcile on a cold worker wake in the middle of a browser session.
dispatch({ type: "init" });
