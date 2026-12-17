import { breakView, transition, validateIntent, workTab, workWindow } from "./session.js";

const alarmName = id => "break:" + id;
const noticeName = id => "reminder:" + id;
const unsupported = {
  state: "error",
  error: "Required browser features are unavailable. Update Chrome or Brave and reopen the extension."
};
const unavailable = {
  state: "blocked",
  error: "This browser couldn’t confirm notification access."
};
const pageError = "Open the toolbar on a fully loaded, regular HTTPS page in a normal window.";

export function createController(api, now = Date.now) {
  const { alarms, notifications, storage } = api;

  async function save(record) {
    await storage.session.set({ session: record });
  }

  async function permissionGranted() {
    try {
      return await notifications.getPermissionLevel() === "granted";
    } catch {
      return false;
    }
  }

  // Clearing a stale resource must never undo an already persisted decision.
  async function cleanup(operation) {
    try {
      await operation();
    } catch {
      console.warn("Smart Break Recovery could not clear a browser resource.");
    }
  }

  async function removeOrphans({ current, setup }) {
    await cleanup(async () => {
      for (const { name } of await alarms.getAll()) {
        if (!current || current.alert || name !== alarmName(current.id)) {
          await alarms.clear(name);
        }
      }
    });
    await cleanup(async () => {
      for (const id of Object.keys(await notifications.getAll())) {
        if (id !== setup && !(current?.alert && id === noticeName(current.id))) {
          await notifications.clear(id);
        }
      }
    });
  }

  async function arm({ id, deadline }) {
    const name = alarmName(id);
    await alarms.create(name, { when: deadline });
    const alarm = await alarms.get(name);
    if (alarm?.scheduledTime !== deadline || alarm.periodInMinutes != null) {
      throw new Error("Alarm verification failed");
    }
  }

  async function captureTarget(id) {
    const win = await api.windows.getLastFocused();
    if (!workWindow(win)) return null;
    const [tab] = await api.tabs.query({ active: true, windowId: win.id });
    if (!workTab(tab, win.id)) return null;

    const bytes = new TextEncoder().encode(id + "\0" + tab.url);
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    const digest = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
    return { windowId: win.id, tabId: tab.id, digest };
  }

  async function start(record, message) {
    const intent = validateIntent(message);
    if (intent.error) return { state: "ready", error: intent.error };
    const id = crypto.randomUUID();
    let target;
    try {
      target = await captureTarget(id);
    } catch {
      return { state: "ready", error: pageError };
    }
    if (!target) return { state: "ready", error: pageError };

    const current = { id, action: intent.action, deadline: now() + intent.duration, target };
    try {
      await arm(current);
      await save({ ...record, current });
    } catch {
      await cleanup(() => alarms.clear(alarmName(id)));
      return { state: "error", error: "Couldn’t verify the alarm or save the break. Check its status before retrying." };
    }
    return breakView(current);
  }

  async function notify(id, title, message) {
    try {
      const created = await notifications.create(id, {
        type: "basic", iconUrl: api.runtime.getURL("icon.png"), title, message
      });
      return created === id;
    } catch {
      return false;
    }
  }

  async function empty(record, message) {
    const { setup } = record;
    if (!await permissionGranted()) {
      if (setup) await save({ ...record, setup: null });
      if (typeof setup === "string") await cleanup(() => notifications.clear(setup));
      return unavailable;
    }
    if (!alarms?.create || !alarms.get || !alarms.getAll || !alarms.clear || !alarms.onAlarm ||
        !notifications.create || !notifications.getAll || !notifications.clear ||
        !notifications.onClicked || !notifications.onClosed || !api.action?.openPopup ||
        !api.tabs?.query || !api.windows?.getLastFocused) return unsupported;

    if (setup === true) {
      return message.type === "start" ? start(record, message) : { state: "ready" };
    }
    if (message.type === "test") {
      const id = "test:" + crypto.randomUUID();
      await save({ ...record, setup: id });
      if (setup) await cleanup(() => notifications.clear(setup));
      const sent = await notify(id, "Smart Break Recovery · Test",
        "Click this alert, then reopen Smart Break Recovery on your work tab.");
      if (!sent) {
        await save({ ...record, setup: null });
        return { state: "setup", error: "The test alert couldn’t be sent. Check your settings and retry." };
      }
      return { state: "waiting" };
    }
    if (setup && message.id === setup) {
      if (message.type === "click") {
        await save({ ...record, setup: true });
        await cleanup(() => notifications.clear(setup));
        return { state: "ready" };
      }
      if (message.type === "closed") {
        await save({ ...record, setup: null });
        return { state: "setup" };
      }
    }
    return { state: setup ? "waiting" : "setup" };
  }

  async function expire(record) {
    // Persist the claim first. A worker interrupted after this write must
    // never repeat a possibly successful OS notification.
    const current = { ...record.current, alert: "claimed" };
    await save({ ...record, current });
    const sent = await notify(noticeName(current.id), "Break over",
      "Open Smart Break Recovery to see your next action.");
    current.alert = sent ? "submitted" : "failed";
    await save({ ...record, current });
    await cleanup(() => alarms.clear(alarmName(current.id)));
    return breakView(current);
  }

  async function handle(message, receivedAt) {
    if (!storage?.session?.get || !storage.session.set) return unsupported;
    const { session = { version: 1, setup: null, current: null } } = await storage.session.get("session");
    if (session.version !== 1) return unsupported;
    if (message.type === "init") await removeOrphans(session);
    const { current } = session;
    switch (transition(current, message, receivedAt)) {
      case "empty":
        return empty(session, message);
      case "cancel":
        await save({ ...session, current: null });
        await cleanup(() => alarms.clear(alarmName(current.id)));
        return empty({ ...session, current: null }, { type: "view" });
      case "expire":
        return expire(session);
      case "pending":
        if (message.type === "click" && message.id === noticeName(current.id)) {
          try {
            await api.action.openPopup({ windowId: current.target.windowId });
          } catch {
            console.warn("Could not open the reminder. Use the toolbar action.");
          }
        }
        return breakView(current);
      case "running": {
        const name = alarmName(current.id);
        try {
          const alarm = await alarms.get(name);
          if (message.name === name || alarm?.scheduledTime !== current.deadline ||
              alarm.periodInMinutes != null) await arm(current);
        } catch {
          return { ...breakView(current), error: "The alarm couldn’t be verified. Reopen the popup to retry or cancel the break." };
        }
        const view = breakView(current);
        if (message.type === "start") view.error = "A break is already in progress.";
        return view;
      }
    }
  }

  let queue = Promise.resolve();
  return function dispatch(message) {
    // Use event receipt order even if storage completes after the deadline.
    const receivedAt = now();
    queue = queue.then(() => handle(message, receivedAt)).catch(() => {
      console.warn("Smart Break Recovery couldn’t verify session state.");
      return { state: "error", error: "Couldn’t verify the saved break. Reload its status before continuing." };
    });
    return queue;
  };
}
