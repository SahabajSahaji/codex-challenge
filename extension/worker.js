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
  dispatch(message, { url: sender.url, documentId: sender.documentId }).then(reply);
  return true;
});

chrome.alarms?.onAlarm?.addListener(({ name }) => dispatch({ type: "alarm", name }));
chrome.notifications?.onClicked?.addListener(id => dispatch({ type: "click", id }));
chrome.notifications?.onClosed?.addListener(id => dispatch({ type: "closed", id }));
function invalidate(tabId) {
  dispatch({ type: "invalidate", tabId });
}
// Never queue tab objects, navigation URLs, titles or favicons.
chrome.tabs?.onUpdated?.addListener((tabId, changes) => {
  if ("url" in changes || changes.status === "loading" || changes.discarded) invalidate(tabId);
});
chrome.tabs?.onRemoved?.addListener(invalidate);
chrome.tabs?.onDetached?.addListener(invalidate);
chrome.tabs?.onReplaced?.addListener((_added, removed) => invalidate(removed));
chrome.runtime.onStartup.addListener(() => dispatch({ type: "init" }));

// Also reconcile on a cold worker wake in the middle of a browser session.
dispatch({ type: "init" });
