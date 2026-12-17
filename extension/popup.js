import { MAX_ACTION } from "./session.js";

const element = id => document.getElementById(id);
const titles = {
  setup: "Check your alerts",
  waiting: "Click the test alert",
  blocked: "Enable notifications",
  ready: "Plan a break",
  running: "On break",
  pending: "Break over",
  error: "Check break status"
};
const instructions = {
  setup: "Click a test alert once per browser session to enable breaks. Then reopen Smart Break Recovery on your work tab.",
  waiting: "After clicking the alert, reopen Smart Break Recovery on your work tab. If you missed it, send another.",
  blocked: "Enable alerts for this browser, then check again."
};
const guidance = {
  submitted: "You can reopen this reminder from the toolbar.",
  claimed: "Alert delivery is uncertain. No second alert will be sent.",
  failed: "The alert couldn’t be sent. Your next action is still available here."
};

let view;
let busy = false;
let refreshNeeded = false;

function updateCount() {
  const count = [...element("action").value.trim()].length;
  element("count").textContent = count + " / " + MAX_ACTION;
  element("count").classList.toggle("over", count > MAX_ACTION);
}

function render(next) {
  const { state } = next;
  const changed = view?.state !== state;
  view = next;
  element("heading").textContent = titles[state];
  element("error").textContent = view.error || "";
  element("setup").hidden = !(state in instructions);
  element("plan").hidden = state !== "ready";
  element("break").hidden = state !== "running" && state !== "pending";
  element("cancel").hidden = state !== "running";
  element("reload").hidden = state !== "error" && state !== "blocked";
  element("test").hidden = state === "blocked";
  element("instructions").textContent = instructions[state] || "";
  element("test").textContent = state === "waiting" ? "Send another test" : "Send test alert";
  element("reload").textContent = state === "blocked" ? "Check again" : "Reload status";

  if (state !== "ready") {
    element("plan").reset();
    updateCount();
  }
  element("saved").textContent = view.action || "";
  if (view.deadline) {
    const time = new Date(view.deadline).toLocaleTimeString();
    element("time").textContent = (state === "running" ? "Ends at " : "Ended at ") + time;
    element("guidance").textContent = state === "running"
      ? "You can close this popup. Keep the browser open and your device awake."
      : guidance[view.alert];
  }
  if (changed) element("heading").focus();
}

async function request(message = { type: "view" }) {
  if (busy) {
    refreshNeeded = true;
    return;
  }
  busy = true;
  for (const button of document.querySelectorAll("button")) button.disabled = true;
  try {
    const reply = await chrome.runtime.sendMessage(message);
    if (!reply) throw new Error("Missing reply");
    // Saving and then clearing a failed test also triggers a storage refresh.
    if (message.type === "view" && reply.state === "setup" && view?.state === "setup") {
      reply.error ??= view.error;
    }
    render(reply);
  } catch {
    // Read back the authoritative record. Never replay a lost mutation.
    render({ state: "error", error: "Connection interrupted. Reload status to check your break." });
    if (message.type !== "view") refreshNeeded = true;
  } finally {
    busy = false;
    for (const button of document.querySelectorAll("button")) button.disabled = false;
    if (refreshNeeded) {
      refreshNeeded = false;
      request();
    }
  }
}

element("action").addEventListener("input", updateCount);
element("test").addEventListener("click", () => request({ type: "test" }));
element("reload").addEventListener("click", () => request());
element("cancel").addEventListener("click", () => request({ type: "cancel", id: view.id }));
element("plan").addEventListener("submit", event => {
  event.preventDefault();
  request({
    type: "start",
    action: element("action").value,
    minutes: Number(element("plan").elements.minutes.value)
  });
});
chrome.storage?.onChanged?.addListener((changes, area) => {
  if (area === "session" && changes.session) request();
});
request();
