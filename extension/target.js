import { normalWindow, workTab } from "./session.js";

const windowError = "Open the toolbar from your work tab in a single normal browser window.";
const pageError = "Choose a fully loaded, regular HTTPS page and reopen the toolbar there.";

async function digest(id, url) {
  const bytes = new TextEncoder().encode(id + "\0" + url);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
}

async function startWindow(api, source) {
  const win = await api.windows.getLastFocused();
  if (!normalWindow(win)) return null;
  if (win.focused) return win;

  // The toolbar popup can be live while Chrome reports focused=false.
  // Popup messages sometimes omit documentId and contexts may report windowId -1.
  // Require one live packaged popup and one candidate browser window.
  if (source?.url !== api.runtime.getURL("popup.html")) return null;
  const contexts = await api.runtime.getContexts({
    contextTypes: ["POPUP"], documentUrls: [source.url]
  });
  const [popup] = contexts;
  if (contexts.length !== 1 || popup.documentUrl !== source.url || popup.incognito ||
      (source.documentId && popup.documentId !== source.documentId) ||
      (popup.windowId !== -1 && popup.windowId !== win.id)) return null;
  const windows = await api.windows.getAll({ windowTypes: ["normal"], populate: false });
  return windows.length === 1 && windows[0].id === win.id ? win : null;
}

export async function captureTarget(api, id, source) {
  const win = await startWindow(api, source).catch(() => null);
  if (!win) return { error: windowError };
  try {
    const tabs = await api.tabs.query({ active: true, windowId: win.id });
    const [tab] = tabs;
    if (tabs.length !== 1 || !tab?.active || !workTab(tab, win.id)) return { error: pageError };
    return { target: { windowId: win.id, tabId: tab.id, digest: await digest(id, tab.url) } };
  } catch {
    return { error: "Couldn’t read the work tab. Reopen the extension from its toolbar button." };
  }
}

// Activation and validation are separate calls. Check both sides of activation,
// including any invalidation received while our own queue is busy.
export async function returnToTarget(api, { id, target }, interrupted) {
  if (!target) return false;
  const { windowId, tabId } = target;
  async function matches(requireActive) {
    const win = await api.windows.get(windowId);
    if (!normalWindow(win) || win.id !== windowId) return false;
    const tab = await api.tabs.get(tabId);
    return workTab(tab, windowId) && tab.id === tabId && (!requireActive || tab.active) &&
      await digest(id, tab.url) === target.digest && !interrupted();
  }
  try {
    if (!await matches(false) || interrupted()) return false;
    await api.tabs.update(tabId, { active: true });
    return await matches(true);
  } catch {
    return false;
  }
}
