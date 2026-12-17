import { breakView, transition, validateIntent } from "./session.js";
import { captureTarget, returnToTarget } from "./target.js";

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

export function createController(api, now = Date.now) {
  const { alarms, notifications, storage } = api;
  let activation = null;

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
        if (!current?.deadline || current.alert || name !== alarmName(current.id)) {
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

  async function start(record, message, source) {
    const intent = validateIntent(message);
    if (intent.error) return { state: "ready", error: intent.error };
    const id = crypto.randomUUID();
    const { target, error } = await captureTarget(api, id, source);
    if (error) return { state: "ready", error };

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

  async function empty(record, message, source) {
    const { setup } = record;
    if (!await permissionGranted()) {
      if (setup) await save({ ...record, setup: null });
      if (typeof setup === "string") await cleanup(() => notifications.clear(setup));
      return unavailable;
    }
    if (!alarms?.create || !alarms.get || !alarms.getAll || !alarms.clear || !alarms.onAlarm ||
        !notifications.create || !notifications.getAll || !notifications.clear ||
        !notifications.onClicked || !notifications.onClosed || !api.action?.openPopup ||
        !api.tabs?.query || !api.tabs.get || !api.tabs.update || !api.tabs.onUpdated ||
        !api.tabs.onRemoved || !api.tabs.onDetached || !api.tabs.onReplaced ||
        !api.windows?.getLastFocused || !api.windows.get || !api.windows.getAll ||
        !api.runtime.getContexts) return unsupported;

    if (setup === true) {
      return message.type === "start" ? start(record, message, source) : { state: "ready" };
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

  async function finish(session, result = null) {
    const { id } = session.current;
    const next = { ...session, current: result };
    // Replace, never merge, so neither the task nor the target survives.
    await save(next);
    await cleanup(() => alarms.clear(alarmName(id)));
    await cleanup(() => notifications.clear(noticeName(id)));
    return result ? breakView(result) : empty(next, { type: "view" });
  }

  async function returnToTask(session) {
    const { current } = session;
    if (!current.target) return breakView(current);
    activation = { tabId: current.target.tabId, interrupted: false };
    try {
      if (await returnToTarget(api, current, () => activation.interrupted)) {
        return { ...breakView(current), returned: true };
      }
      const unavailable = { ...current, target: null };
      await save({ ...session, current: unavailable });
      return breakView(unavailable);
    } finally {
      activation = null;
    }
  }

  async function handle(message, receivedAt, source) {
    if (!storage?.session?.get || !storage.session.set) return unsupported;
    const { session = { version: 1, setup: null, current: null } } = await storage.session.get("session");
    if (session.version !== 1) return unsupported;
    if (message.type === "init") await removeOrphans(session);
    if (message.type === "invalidate") {
      if (session.current?.target?.tabId !== message.tabId) return;
      session.current = { ...session.current, target: null };
      await save(session);
    }
    const { current } = session;
    switch (transition(current, message, receivedAt)) {
      case "empty":
        return empty(session, message, source);
      case "cancel":
      case "abandon":
      case "dismiss":
        return finish(session);
      case "confirm":
        return finish(session, {
          id: current.id, elapsedSeconds: Math.round((receivedAt - current.deadline) / 1000)
        });
      case "result":
        return breakView(current);
      case "return":
        return returnToTask(session);
      case "expire":
        return expire(session);
      case "pending":
        if (message.type === "click" && message.id === noticeName(current.id)) {
          try {
            const windowId = current.target?.windowId ??
              (await api.windows.getLastFocused({ windowTypes: ["normal"] })).id;
            await api.action.openPopup({ windowId });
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
  return function dispatch(message, source) {
    // Use event receipt order even if storage completes after the deadline.
    const receivedAt = now();
    if (message.type === "invalidate" && activation && message.tabId === activation.tabId) {
      activation.interrupted = true;
    }
    queue = queue.then(() => handle(message, receivedAt, source)).catch(() => {
      console.warn("Smart Break Recovery couldn’t verify session state.");
      return { state: "error", error: "Couldn’t verify the saved break. Reload its status before continuing." };
    });
    return queue;
  };
}
