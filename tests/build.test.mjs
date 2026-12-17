import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { createController } from "../extension/controller.js";
import { validCommand } from "../extension/session.js";

const view = { type: "view" };
const start = { type: "start", action: "Draft a paragraph", minutes: 5 };
const testAlert = { type: "test" };
const click = id => ({ type: "click", id });
const cancel = id => ({ type: "cancel", id });
const wake = name => ({ type: "alarm", name });
const fail = async () => { throw new Error("Simulated API failure"); };

// New controllers share browser-owned data but never share a queue or clock snapshot.
function browser() {
  const b = {
    time: 1_800_000_000_000,
    win: { id: 2, type: "normal", focused: true },
    tab: { id: 3, windowId: 2, active: true, status: "complete", url: "https://work.test/a?q=1#b" },
    alarms: new Map(), notices: new Map(), sent: [], popups: []
  };
  b.api = {
    runtime: { getURL: name => "chrome-extension://test/" + name },
    action: { openPopup: async options => b.popups.push(options) },
    windows: { getLastFocused: async () => b.win },
    tabs: {
      query: async query => {
        assert.deepEqual(query, { active: true, windowId: b.win.id });
        return [b.tab];
      }
    },
    storage: { session: {
      get: async () => ({ session: structuredClone(b.record) }),
      set: async ({ session }) => { b.record = structuredClone(session); }
    } },
    alarms: {
      onAlarm: {},
      create: async (name, { when }) => b.alarms.set(name, { name, scheduledTime: when }),
      get: async name => b.alarms.get(name),
      getAll: async () => [...b.alarms.values()],
      clear: async name => b.alarms.delete(name)
    },
    notifications: {
      onClicked: {}, onClosed: {},
      getPermissionLevel: async () => "granted",
      create: async (id, options) => {
        b.sent.push({ id, options, claim: b.record?.current?.alert });
        b.notices.set(id, options);
        return id;
      },
      getAll: async () => Object.fromEntries(b.notices),
      clear: async id => b.notices.delete(id)
    }
  };
  b.restart = () => { b.send = createController(b.api, () => b.time); };
  b.restart();
  return b;
}

async function ready() {
  const b = browser();
  assert.equal((await b.send(testAlert)).state, "waiting");
  assert.equal((await b.send(click(b.sent[0].id))).state, "ready");
  return b;
}

test("only popup commands with the approved fields can enter the queue", () => {
  for (const cmd of [view, start, testAlert, cancel("id")]) assert.ok(validCommand(cmd));
  for (const invalid of [null, {}, [], click("id"), wake("id"), { ...start, target: {} },
    { ...start, deadline: 1 }, { ...start, minutes: "5" }, { ...start, action: null },
    { ...view, id: 1 }, cancel(2), { type: "cancel" }]) assert.ok(!validCommand(invalid));
});

test("R1 trims and counts code points, accepts each duration, keeps the exact URL only as a salted digest", async () => {
  const b = await ready();
  const digests = new Set();
  for (const [minutes, action] of [[5, "a"], [10, "📝".repeat(140)], [15, "<em>Write</em>"]]) {
    const result = await b.send({ ...start, minutes, action: "  " + action + "\n" });
    assert.equal(result.state, "running");
    assert.equal(result.action, action);
    assert.equal(result.deadline, b.time + minutes * 60_000);
    assert.equal(b.alarms.size, 1);
    assert.equal(b.alarms.get("break:" + result.id).scheduledTime, result.deadline);
    const digest = createHash("sha256").update(result.id + "\0" + b.tab.url).digest("hex");
    digests.add(digest);
    assert.deepEqual(b.record.current.target, { windowId: 2, tabId: 3, digest });
    assert.ok(!("target" in result));
    assert.ok(!JSON.stringify(b.record).includes(b.tab.url));
    await b.send(cancel(result.id));
  }
  assert.equal(digests.size, 3);
});

test("R1 refuses blank, oversized and invalid durations with no break or alarm", async () => {
  const b = await ready();
  for (const invalid of [{ action: "" }, { action: " \t " }, { action: "📝".repeat(141) },
    { minutes: 0 }, { minutes: 5.1 }, { minutes: 20 }]) {
    assert.ok((await b.send({ ...start, ...invalid })).error);
    assert.equal(b.record.current, null);
    assert.equal(b.alarms.size, 0);
  }
});

test("R1 refuses unreadable, changing, restricted and non-work pages", async () => {
  const b = await ready();
  const { win, tab } = b;
  for (const change of [{ id: -1 }, { active: false }, { windowId: 4 }, { discarded: true },
    { status: "loading" }, { pendingUrl: "https://elsewhere.test/" }, { incognito: true },
    ...[undefined, "", "http://work.test", "chrome://settings", "brave://newtab",
      "https://chromewebstore.google.com/", "https://chrome.google.com/webstore/"].map(url => ({ url }))]) {
    b.tab = { ...tab, ...change };
    assert.match((await b.send(start)).error, /HTTPS/);
  }
  b.tab = tab;
  for (const change of [{ id: -1 }, { focused: false }, { type: "popup" }, { incognito: true }]) {
    b.win = { ...win, ...change };
    assert.match((await b.send(start)).error, /HTTPS/);
  }
  b.win = win;
  b.api.tabs.query = fail;
  assert.match((await b.send(start)).error, /HTTPS/);
  assert.equal(b.record.current, null);
  assert.equal(b.alarms.size, 0);
});

test("R2 two starts serialize, a lost response and 60 seconds away preserve the first break", async () => {
  const b = await ready();
  const [first, second] = await Promise.all([b.send(start), b.send({ ...start, action: "Other" })]);
  assert.ok(second.error);
  assert.equal(second.id, first.id);
  b.time += 60_000;
  b.restart();
  assert.deepEqual(await b.send({ type: "init" }), first);
  assert.deepEqual(await b.send(cancel("stale")), first);
  assert.equal(b.alarms.size, 1);
  assert.equal((await b.send(cancel(first.id))).state, "ready");
  assert.equal(b.record.current, null);
  assert.equal(b.alarms.size, 0);
  b.time = first.deadline + 1;
  await b.send(wake("break:" + first.id));
  assert.equal(b.record.current, null);
  assert.equal(b.sent.length, 1); // setup only
});

test("R2 failed alarm creation, verification or storage cannot acknowledge a break", async () => {
  for (const inject of [
    b => { b.api.alarms.create = fail; },
    b => { b.api.alarms.get = async () => undefined; },
    b => { b.api.alarms.get = async () => ({ scheduledTime: b.time }); },
    b => { b.api.storage.session.set = fail; }
  ]) {
    const b = await ready();
    inject(b);
    assert.equal((await b.send(start)).state, "error");
    assert.equal(b.alarms.size, 0);
    assert.equal(b.record.current, null);
  }
});

test("R2 receipt before the deadline wins even when storage finishes late", async () => {
  const b = await ready();
  const running = await b.send(start);
  b.time = running.deadline - 1;
  const queued = b.send(view);
  const cancellation = b.send(cancel(running.id));
  b.time += 50;
  const alarm = b.send(wake("break:" + running.id));
  assert.deepEqual(await queued, running);
  assert.equal((await cancellation).state, "ready");
  await alarm;
  assert.equal(b.record.current, null);
  assert.equal(b.sent.length, 1);
});

test("R2 failed cancellation preserves the saved break and alarm", async t => {
  t.mock.method(console, "warn", () => {});
  const b = await ready();
  const running = await b.send(start);
  b.api.storage.session.set = fail;
  assert.equal((await b.send(cancel(running.id))).state, "error");
  assert.deepEqual(await b.send(view), running);
  assert.equal(b.alarms.size, 1);
});

test("R3 denied, unavailable or failed permission checks block setup and revoke a previous pass", async () => {
  for (const check of [async () => "denied", undefined, fail]) {
    const b = await ready();
    b.api.notifications.getPermissionLevel = check;
    assert.equal((await b.send(start)).state, "blocked");
    assert.equal((await b.send(testAlert)).state, "blocked");
    assert.equal(b.record.setup, null);
    assert.equal(b.alarms.size, 0);
    b.api.notifications.getPermissionLevel = async () => "granted";
    assert.equal((await b.send(start)).state, "setup");
  }
  const b = await ready();
  delete b.api.action.openPopup;
  assert.equal((await b.send(start)).state, "error");
  assert.equal(b.alarms.size, 0);
});

test("R3 only the latest matching test click enables start, including after a worker wake", async () => {
  const b = browser();
  assert.equal((await b.send(start)).state, "setup");
  await b.send(testAlert);
  const old = b.record.setup;
  assert.equal((await b.send(start)).state, "waiting");
  assert.equal(b.record.current, null);
  assert.equal(b.alarms.size, 0);
  await b.send(testAlert);
  const replacement = b.record.setup;
  assert.notEqual(old, replacement);
  assert.ok(!b.notices.has(old));
  assert.equal((await b.send(click(old))).state, "waiting");
  assert.equal((await b.send({ type: "closed", id: replacement })).state, "setup");
  assert.equal((await b.send(click(replacement))).state, "setup");
  const create = b.api.notifications.create;
  b.api.notifications.create = fail;
  assert.ok((await b.send(testAlert)).error);
  assert.equal(b.record.setup, null);
  assert.equal((await b.send(start)).state, "setup");
  b.api.notifications.create = create;
  await b.send(testAlert);
  const testId = b.record.setup;
  b.restart();
  await b.send({ type: "init" });
  assert.ok(b.notices.has(testId));
  assert.equal((await b.send(click(testId))).state, "ready");
  assert.equal(b.record.setup, true);
  assert.equal((await browser().send(view)).state, "setup");
});

test("R3 initialization clears orphans and repairs a missing future alarm without extending it", async () => {
  const b = await ready();
  const running = await b.send(start);
  b.alarms.clear();
  b.alarms.set("obsolete", { name: "obsolete" });
  b.notices.set("leftover", {});
  b.time += 80_000;
  b.restart();
  assert.deepEqual(await b.send({ type: "init" }), running);
  assert.equal(b.notices.size, 0);
  assert.equal(b.alarms.size, 1);
  const name = "break:" + running.id;
  assert.equal(b.alarms.get(name).scheduledTime, running.deadline);
  b.time = running.deadline - 1;
  b.alarms.clear();
  await b.send(wake(name));
  assert.equal(b.alarms.get(name).scheduledTime, running.deadline);
  assert.equal(b.sent.length, 1);
});

test("R3 a failed repair warns the user and a later retry retains the original deadline", async () => {
  const b = await ready();
  const running = await b.send(start);
  b.time += 90_000;
  b.alarms.clear();
  const create = b.api.alarms.create;
  b.api.alarms.create = fail;
  const warning = await b.send(view);
  assert.match(warning.error, /alarm/);
  assert.equal(warning.id, running.id);
  b.api.alarms.create = create;
  assert.deepEqual(await b.send(view), running);
  assert.equal(b.alarms.get("break:" + running.id).scheduledTime, running.deadline);
});

test("R3 never submits before a successful claim, even if the alarm has already fired", async t => {
  t.mock.method(console, "warn", () => {});
  const b = await ready();
  const running = await b.send(start);
  b.time = running.deadline;
  b.alarms.clear();
  const save = b.api.storage.session.set;
  b.api.storage.session.set = fail;
  assert.equal((await b.send(wake("break:" + running.id))).state, "error");
  assert.equal(b.record.current.alert, undefined);
  assert.equal(b.sent.length, 1);
  b.api.storage.session.set = save;
  b.time += 3_000;
  assert.equal((await b.send(view)).alert, "submitted");
  assert.equal(b.sent.length, 2);
});

test("R3 deadline wins over cancellation, simultaneous wakeups and reopening produce one generic alert", async () => {
  for (const first of ["view", "cancel", "alarm", "init"]) {
    const b = await ready();
    const running = await b.send(start);
    b.time = running.deadline + (first === "alarm" ? 8_000 : 0);
    const alarm = wake("break:" + running.id);
    const event = { view, cancel: cancel(running.id), alarm, init: { type: "init" } }[first];
    const [pending] = await Promise.all([event, alarm, view, start].map(b.send));
    assert.equal(pending.state, "pending");
    assert.equal(pending.action, start.action);
    assert.equal(pending.deadline, running.deadline);
    assert.equal(pending.alert, "submitted");
    assert.equal(b.alarms.size, 0);
    assert.equal(b.sent.length, 2);
    const { id, options, claim } = b.sent[1];
    assert.equal(claim, "claimed");
    assert.ok(!JSON.stringify(options).includes(start.action));
    assert.ok(!JSON.stringify(options).includes(b.tab.url));
    b.restart();
    await b.send({ type: "init" });
    assert.ok(b.notices.has(id));
    await b.send(click("stale"));
    assert.equal(b.popups.length, 0);
    await b.send(click(id));
    assert.deepEqual(b.popups, [{ windowId: b.win.id }]);
    assert.deepEqual(await b.send({ type: "closed", id }), pending);
    assert.deepEqual(await b.send(view), pending);
    assert.equal(b.sent.length, 2);
  }
});

test("R3 a failed submission or popup leaves a readable reminder without automatic retries", async t => {
  t.mock.method(console, "warn", () => {});
  const b = await ready();
  const running = await b.send(start);
  b.time = running.deadline;
  const create = t.mock.method(b.api.notifications, "create", fail);
  const pending = await b.send(view);
  assert.equal(pending.alert, "failed");
  assert.equal(pending.action, start.action);
  assert.deepEqual(await b.send(wake("break:" + running.id)), pending);
  assert.equal(create.mock.callCount(), 1);

  const other = await ready();
  const { deadline } = await other.send(start);
  other.time = deadline;
  const submitted = await other.send(view);
  other.api.action.openPopup = fail;
  await other.send(click(other.sent[1].id));
  assert.deepEqual(await other.send(view), submitted);
});

test("R3 interruption after claim leaves delivery uncertain and never repeats it", async t => {
  t.mock.method(console, "warn", () => {});
  const b = await ready();
  const { deadline } = await b.send(start);
  b.time = deadline;
  const set = b.api.storage.session.set;
  b.api.storage.session.set = data => data.session.current.alert === "submitted" ? fail() : set(data);
  assert.equal((await b.send(view)).state, "error");
  assert.equal(b.record.current.alert, "claimed");
  b.restart();
  const pending = await b.send({ type: "init" });
  assert.equal(pending.alert, "claimed");
  assert.equal(pending.action, start.action);
  assert.equal(b.sent.length, 2);
  assert.equal(b.alarms.size, 0);
});

test("worker routes browser events and rejects forged sources and caller-supplied fields", async t => {
  const b = browser();
  const events = {};
  function listener(key) {
    return { addListener(fn) { events[key] = fn; } };
  }
  b.api.runtime.id = "test";
  b.api.runtime.onStartup = listener("startup");
  b.api.runtime.onMessage = listener("message");
  b.api.alarms.onAlarm = listener("alarm");
  b.api.notifications.onClicked = listener("click");
  b.api.notifications.onClosed = listener("closed");
  t.mock.method(Date, "now", () => b.time);
  globalThis.chrome = b.api;
  t.after(() => { delete globalThis.chrome; });
  await import("../extension/worker.js");

  const sender = { id: "test", url: b.api.runtime.getURL("popup.html") };
  function request(message, source = sender) {
    return new Promise(resolve => events.message(message, source, resolve));
  }
  for (const source of [{ ...sender, id: "other" }, { ...sender, url: "https://work.test/" },
    { ...sender, tab: b.tab }]) {
    assert.equal((await request(testAlert, source)).state, "error");
  }
  assert.equal(b.sent.length, 0);
  assert.equal((await request(testAlert)).state, "waiting");
  assert.equal((await request(click(b.record.setup))).state, "error");
  events.click(b.record.setup);
  assert.equal((await request(view)).state, "ready");
  assert.equal((await request({ ...start, deadline: 12 })).state, "error");
  const running = await request(start);
  b.time = running.deadline;
  events.alarm({ name: "break:" + running.id });
  assert.equal((await request(view)).state, "pending");
  events.click(b.sent[1].id);
  events.closed(b.sent[1].id);
  assert.equal((await request(view)).action, start.action);
  assert.deepEqual(b.popups, [{ windowId: b.win.id }]);
  assert.equal(b.sent.length, 2);
});
