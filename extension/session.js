// Session rules are independent of the browser, its clock and its event queue.
export const MAX_ACTION = 140;

export function validCommand(message) {
  if (!message || typeof message !== "object" || Array.isArray(message)) return false;
  const count = Object.keys(message).length;
  switch (message.type) {
    case "view":
    case "test":
      return count === 1;
    case "start":
      return count === 3 && typeof message.action === "string" &&
        typeof message.minutes === "number";
    case "cancel":
      return count === 2 && typeof message.id === "string";
    default:
      return false;
  }
}

export function validateIntent({ action, minutes }) {
  const trimmed = action.trim();
  if (!trimmed || [...trimmed].length > MAX_ACTION) {
    return { error: "Enter a next action of 1–140 characters." };
  }
  if (![5, 10, 15].includes(minutes)) {
    return { error: "Choose 5, 10 or 15 minutes." };
  }
  return { action: trimmed, duration: minutes * 60_000 };
}

function validId(id) {
  return Number.isSafeInteger(id) && id > 0;
}

export function workWindow(win) {
  return win?.type === "normal" && win.focused && !win.incognito && validId(win.id);
}

export function workTab(tab, windowId) {
  if (!validId(tab?.id) || tab.windowId !== windowId || !tab.active ||
      tab.incognito || tab.discarded || tab.status !== "complete" || tab.pendingUrl ||
      typeof tab.url !== "string" || !URL.canParse(tab.url)) return false;

  const url = new URL(tab.url);
  const host = url.hostname.replace(/\.$/, "");
  return url.protocol === "https:" && host !== "chromewebstore.google.com" &&
    !(host === "chrome.google.com" && /^\/webstore(\/|$)/.test(url.pathname));
}

export function transition(current, command, receivedAt) {
  if (!current) return "empty";
  if (current.alert) return "pending";
  if (receivedAt >= current.deadline) return "expire";
  if (command.type === "cancel" && command.id === current.id) return "cancel";
  return "running";
}

export function breakView({ id, action, deadline, alert }) {
  return alert
    ? { state: "pending", action, deadline, alert }
    : { state: "running", id, action, deadline };
}
