// Opt-in offline integration test. Node 26, installed Chrome or Brave, disposable profile.
// Usage: node tests/browser.mjs Chrome [--timed]
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempDisposableSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const browser = process.argv[2];
const timed = process.argv.includes("--timed");
assert.ok(["Chrome", "Brave"].includes(browser), "Choose Chrome or Brave");
const exe = join(process.env.ProgramFiles, browser === "Chrome"
  ? "Google/Chrome/Application/chrome.exe" : "BraveSoftware/Brave-Browser/Application/brave.exe");

// Only this child process has the debugging pipe. Never connect to a user profile.
using profile = mkdtempDisposableSync(join(tmpdir(), "sbr-test-"));
const child = spawn(exe, [
  "--headless", "--user-data-dir=" + profile.path, "--remote-debugging-pipe",
  "--enable-unsafe-extension-debugging", "--no-first-run", "--no-default-browser-check",
  "--disable-background-networking", "--disable-component-update", "--disable-sync",
  "--host-resolver-rules=MAP * ~NOTFOUND", "about:blank"
], { windowsHide: true, stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
const exited = once(child, "exit");
const handlers = new Map();
let externalRequests = 0;
let counter = 0;
let buffer = "";
child.stdio[4].setEncoding("utf8").on("data", chunk => {
  const parts = (buffer + chunk).split("\0");
  buffer = parts.pop();
  for (const part of parts) {
    const { id, result, error, method, params, sessionId } = JSON.parse(part);
    if (id) handlers.get(id)?.(result, error);
    if (method === "Network.requestWillBeSent" && /^(https?|wss?):/.test(params.request.url)) {
      externalRequests++;
    }
    if (method === "Fetch.requestPaused") {
      // Supply synthetic pages in this process. No HTTPS server or certificate override.
      send("Fetch.fulfillRequest", {
        requestId: params.requestId, responseCode: 200,
        responseHeaders: [{ name: "Content-Type", value: "text/html" }],
        body: Buffer.from("<!doctype html><title>Synthetic work</title><p>Work</p>").toString("base64")
      }, sessionId);
    }
  }
});

function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++counter;
    const timer = setTimeout(() => reject(Error(method + " timed out")), 10000);
    handlers.set(id, (result, error) => {
      clearTimeout(timer);
      handlers.delete(id);
      if (error) reject(Error(method + ": " + error.message));
      else resolve(result);
    });
    child.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
  });
}

async function evaluate(session, expression) {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, session);
  if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
}

async function until(check, description) {
  for (let i = 0; i < 100; i++) {
    const value = await check();
    if (value) return value;
    await wait(75);
  }
  throw Error("Did not observe " + description);
}

const targets = async () => (await send("Target.getTargets")).targetInfos;
const attach = async targetId => (await send("Target.attachToTarget", { targetId, flatten: true })).sessionId;
const url = "https://work.test/report?q=1#results";
const action = "<b>Write the first sentence</b>";

async function page(targetId) {
  const session = await attach(targetId);
  await send("Fetch.enable", { patterns: [{ urlPattern: "https://work.test/*" }] }, session);
  await send("Page.navigate", { url }, session);
  await until(() => evaluate(session, "document.title==='Synthetic work' && document.readyState==='complete'"), "HTTPS fixture");
  const tabs = (await send("Target.getTargets", { filter: [{ type: "tab" }] })).targetInfos;
  const tab = tabs.find(t => t.type === "tab" && t.url === url && !seen.has(t.targetId));
  assert.ok(tab);
  seen.add(tab.targetId);
  return { targetId, session, tab: tab.targetId };
}
const seen = new Set();
let popup;
const read = expression => evaluate(popup, expression);
const record = () => read("chrome.storage.session.get('session').then(x => x.session)");
const heading = () => read("document.querySelector('h1')?.textContent");
const visible = selector => read("!!document.querySelector(" + JSON.stringify(selector) + ")?.getClientRects().length");

async function key(name, code, number) {
  for (const type of ["keyDown", "keyUp"]) {
    const text = type === "keyDown" && name === "Enter" ? "\r" : "";
    await send("Input.dispatchKeyEvent", { type, key: name, code, text, windowsVirtualKeyCode: number }, popup);
  }
}

async function press(selector) {
  assert.ok(await visible(selector), "Missing control " + selector);
  for (let i = 0; i < 16; i++) {
    if (await read("document.activeElement.matches(" + JSON.stringify(selector) + ")")) {
      if (selector !== "#action") await key("Enter", "Enter", 13);
      return;
    }
    await key("Tab", "Tab", 9);
  }
  throw Error("Cannot tab to " + selector);
}

async function run() {
  console.log(browser, (await send("Browser.getVersion")).product, timed ? "real timer" : "accelerated");
  const { id } = await send("Extensions.loadUnpacked", { path: resolve("extension") });
  const base = "chrome-extension://" + id + "/";
  const find = async file => (await targets()).find(t => t.url === base + file);
  const workerTarget = await until(() => find("worker.js"), "extension worker");
  // Monitor the extension contexts only, never attach to a sleeping worker in a timed break.
  if (!timed) await send("Network.enable", {}, await attach(workerTarget.targetId));
  const work = await page((await targets()).find(t => t.type === "page" && t.url === "about:blank").targetId);

  async function inspectPopup() {
    popup = await attach((await until(() => find("popup.html"), "popup")).targetId);
    if (!timed) await send("Network.enable", {}, popup);
    await until(async () => {
      const h = await heading();
      return h && !h.startsWith("Checking");
    }, "popup ready");
  }
  async function open(host) {
    await send("Target.activateTarget", { targetId: host.targetId });
    await send("Extensions.triggerAction", { id, targetId: host.tab });
    await inspectPopup();
  }
  async function close() {
    await read("window.close()");
    await until(async () => !await find("popup.html"), "popup closed");
  }
  async function start() {
    await open(work);
    assert.equal(await heading(), "Plan a break");
    await press("#action");
    await send("Input.insertText", { text: "  " + action + "  " }, popup);
    await press("[type=submit]");
    await until(async () => await visible("#cancel") || await read("document.querySelector('#error').textContent"), "start response");
    assert.equal(await read("document.querySelector('#error').textContent"), "");
    const current = (await record()).current;
    assert.equal(current.action, action);
    assert.equal(await read("document.querySelector('#saved').childElementCount"), 0);
    assert.equal((await read("chrome.alarms.getAll()"))[0].scheduledTime, current.deadline);
    return current;
  }
  await open(work);
  assert.equal(await heading(), "Check your alerts");
  const shortcuts = await read("chrome.commands.getAll()");
  console.log("Action shortcut:", shortcuts.find(c => c.name === "_execute_action")?.shortcut || "unassigned");
  assert.equal(await read("document.querySelector('#action').spellcheck"), false);
  assert.equal(await read("document.querySelector('#action').autocomplete"), "off");
  assert.equal(await read("document.activeElement.id"), "heading");
  assert.equal(await visible("#plan"), false);
  await press("#test");
  await until(async () => await heading() === "Click the test alert", "test notice");
  console.log("Test notification requested. Simulating its click inside this disposable profile.");
  // Headless mode has no clickable desktop toast. Call the real controller in the fixture only.
  await read("import('./controller.js').then(async m => m.createController(chrome)({type:'click',id:(await chrome.storage.session.get('session')).session.setup}))");
  await until(() => visible("#plan"), "setup pass");
  await close();
  if (!timed) {
    // Reproduce the reported focused=false flag only in the disposable worker.
    // The popup, sender document, window enumeration and activeTab grant are real.
    const worker = await attach((await find("worker.js")).targetId);
    await evaluate(worker, `{
      const get = chrome.windows.getLastFocused;
      globalThis.restoreFocusAPI = () => { chrome.windows.getLastFocused = get; };
      chrome.windows.getLastFocused = async () => {
        globalThis.focusProbeRan = true;
        return { ...await get.call(chrome.windows), focused: false };
      };
    }`);
    await start();
    assert.equal(await evaluate(worker, "globalThis.focusProbeRan"), true);
    await evaluate(worker, "restoreFocusAPI(); delete globalThis.restoreFocusAPI; delete globalThis.focusProbeRan");
    await send("Target.detachFromTarget", { sessionId: worker });
    await press("#cancel");
    await until(() => visible("#plan"), "cancel after focus probe");
    await close();
    console.log("Start with simulated focused=false and real popup identity passed.");
  }
  const first = await start();
  await close();
  if (timed) await wait(60500);
  await open(work);
  assert.deepEqual((await record()).current, first);
  await press("#cancel");
  await until(() => visible("#plan"), "cancel");
  assert.equal((await record()).current, null);
  assert.deepEqual(await read("chrome.alarms.getAll()"), []);
  console.log("Persistence and cancellation passed", timed ? "after 60s" : "on reopen");
  await close();
  const running = await start();
  await close();
  const other = await page((await send("Target.createTarget", { url: "about:blank" })).targetId);
  await send("Target.activateTarget", { targetId: other.targetId });
  if (timed) {
    console.log("Waiting for five-minute alarm on another tab, popup and worker inspector closed.");
    await wait(running.deadline - Date.now() - 750);
    console.log("Worker present before deadline:", !!await find("worker.js"));
    await wait(running.deadline - Date.now());
    await until(() => find("worker.js"), "worker wake");
    await wait(900);
    const worker = await attach((await find("worker.js")).targetId);
    await until(() => evaluate(worker, "typeof chrome !== 'undefined' && !!chrome.storage?.session"), "worker API");
    const snapshot = await evaluate(worker, "chrome.storage.session.get('session').then(x=>x.session.current)");
    console.log("Observed status", snapshot.alert, "at offset (ms)", Date.now() - running.deadline);
    assert.equal(snapshot.alert, "submitted");
    assert.equal(snapshot.id, running.id);
    assert.deepEqual(Object.keys(await evaluate(worker, "chrome.notifications.getAll()")), ["reminder:" + running.id]);
    await send("Target.detachFromTarget", { sessionId: worker });
  }
  await open(other);
  async function expire() {
    // Arrange a past deadline externally. Production has no test mode or shortened duration.
    await read("chrome.storage.session.get('session').then(({session}) => {session.current.deadline=Date.now()-42000; return chrome.storage.session.set({session})})");
    await until(() => visible("#decisions"), "expiry");
  }
  if (!timed) {
    await expire();
    await close();
    // Exercise the notification handler's browser API separately from a native click.
    const worker = await attach((await find("worker.js")).targetId);
    await evaluate(worker, "chrome.windows.getLastFocused().then(w => chrome.action.openPopup({windowId:w.id}))");
    await inspectPopup();
    await send("Target.detachFromTarget", { sessionId: worker });
    console.log("Programmatic popup open succeeded.");
  }
  assert.equal(await heading(), "Break over");
  assert.equal(await read("document.querySelector('#saved').textContent"), action);
  assert.ok(await visible("#return"), "Original tab should still be available");
  const active = () => read("chrome.tabs.query({active:true,lastFocusedWindow:true}).then(([t])=>t.id)");
  const otherId = await active();
  assert.notEqual(otherId, running.target.tabId);
  await press("#return");
  await until(async () => !await find("popup.html"), "return to work");
  assert.ok(await evaluate(work.session, "document.visibilityState==='visible'"));
  assert.ok(await evaluate(other.session, "document.visibilityState==='hidden'"));
  await open(work);
  assert.equal(await active(), running.target.tabId);
  assert.equal(await heading(), "Break over");
  if (timed) await wait(running.deadline + 42000 - Date.now());
  const deadline = (await record()).current.deadline;
  const expectedSeconds = timed ? 42 : Math.round((Date.now() - deadline) / 1000);
  await press("#confirm");
  await until(() => visible("#result"), "result");
  const result = (await record()).current;
  assert.deepEqual(Object.keys(result).sort(), ["elapsedSeconds", "id"]);
  assert.ok(Math.abs(result.elapsedSeconds - expectedSeconds) <= 1, "Unexpected seconds: " + result.elapsedSeconds);
  assert.equal(await read("document.querySelector('#saved').textContent"), "");
  await until(async () => !Object.keys(await read("chrome.notifications.getAll()")).length, "notification cleanup");
  console.log("Exact return with duplicate URLs and confirmation passed:", result.elapsedSeconds, "seconds");
  await press("[data-command=dismiss]");
  await until(() => visible("#plan"), "dismissal");
  assert.equal((await record()).current, null);
  assert.equal(await read("document.querySelector('#action').value"), "");
  assert.deepEqual(await read("chrome.storage.local.get(null)"), {});
  assert.deepEqual(await read("chrome.storage.sync.get(null)"), {});
  await close();
  for (const change of ["reload", "fragment", "close"]) {
    await start();
    await close();
    await send("Target.activateTarget", { targetId: other.targetId });
    if (change === "reload") await send("Page.reload", {}, work.session);
    if (change === "fragment") await evaluate(work.session, "location.hash='different'");
    if (change === "close") await send("Target.closeTarget", { targetId: work.targetId });
    await open(other);
    await until(async () => (await record()).current.target === null, change + " invalidation");
    if (change === "fragment") await evaluate(work.session, "location.hash='results'");
    await expire();
    assert.equal(await visible("#return"), false);
    assert.match(await read("document.querySelector('#guidance').textContent"), /manually/);
    await press("#abandon");
    await until(() => visible("#plan"), "abandonment");
    assert.equal((await record()).current, null);
    assert.equal(await active(), otherId);
    await close();
    console.log("Manual recovery and abandonment passed after", change);
  }
  if (!timed) {
    assert.equal(externalRequests, 0);
    console.log("No external requests observed in monitored extension contexts.");
  }
}
try {
  await run();
} finally {
  if (child.exitCode === null) {
    await send("Browser.close").catch(() => {});
    await exited;
  }
  await wait(400);
}
