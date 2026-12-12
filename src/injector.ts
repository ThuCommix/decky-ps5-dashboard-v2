import { findSP } from "@decky/ui";

import { prune, repaint, restore, restoreAll } from "./palette";

const STYLE_ID = "ps5-dashboard-theme";
/** Marks the Steam menu / Quick Access documents, which the theme sizes differently (see theme.ts). */
const POPUP_ATTR = "data-psd-popup";
/** Game Mode windows to style: the main UI, Quick Access and the Steam menu. Desktop windows are left alone. */
const POPUP_NAME = /^(SP(?! Desktop)|QuickAccess|MainMenu)/;
/** Titles of the Steam menu and Quick Access windows (e.g. "MainMenu_uid2"). */
const NAV_WINDOW_TITLE = /^(MainMenu|QuickAccess)_/;
const KEEPALIVE_MS = 2000;

let css = "";
/** Accent color for the PS5 repaint of Steam's own colors, or null to leave them alone. */
let paletteAccent: string | null = null;
let timer: number | undefined;

function targetDocuments(): { doc: Document; popup: boolean }[] {
  // The main window is `SP`, which the popup manager also lists — it must keep its bar for Steam's own
  // pages, so it's recorded first and never upgraded to a popup below.
  const docs = new Map<Document, boolean>();
  let main: Document | undefined;
  try {
    const sp = findSP();
    if (sp?.document) {
      main = sp.document;
      docs.set(main, false);
    }
  } catch {
    // findSP throws while Game Mode's main window doesn't exist yet.
  }
  try {
    const popups: Map<string, any> | undefined = (window as any).g_PopupManager?.m_mapPopups;
    popups?.forEach((popup, name) => {
      const doc: Document | undefined = popup?.m_popup?.document;
      if (!doc) return;
      // "SP" is the main Game Mode window, listed here like the menus. If findSP() failed it is still
      // the main window and must not take the popup sizing, so classify it by name, not by exclusion.
      if (name.startsWith("SP") && !name.startsWith("SP Desktop")) {
        main = main ?? doc;
        docs.set(doc, false);
      } else if (POPUP_NAME.test(name) && doc !== main) {
        docs.set(doc, true);
      }
    });
  } catch {
    // Popup manager internals changed; the main window above is still covered.
  }
  try {
    // In Game Mode the Steam menu and Quick Access are separate browser windows that don't always show
    // up in the popup manager; the controller navigation manager is where Steam keeps them.
    const nav = (window as any).SteamUIStore?.m_GamepadNavigationManager ?? (window as any).FocusNavController;
    for (const ctx of nav?.m_rgAllContexts ?? []) {
      for (const tree of ctx?.m_rgGamepadNavigationTrees ?? []) {
        const doc: Document | undefined = tree?.m_window?.document;
        if (doc && doc !== main && NAV_WINDOW_TITLE.test(doc.title)) docs.set(doc, true);
      }
    }
  } catch {
    // Navigation internals changed; the windows found above are still covered.
  }
  return [...docs].map(([doc, popup]) => ({ doc, popup }));
}

/** Puts the theme in every target window (re-adding it to windows Steam recreated) and repaints new Steam sheets. */
function sync() {
  for (const { doc, popup } of targetDocuments()) {
    if (!doc.head) continue;
    // Attribute rather than a class: Steam rewrites the root's classes (on wake from sleep, among
    // others), and this marker must survive because the popup sizing rules depend on it.
    const root = doc.documentElement;
    if (popup && !root.hasAttribute(POPUP_ATTR)) root.setAttribute(POPUP_ATTR, "");
    else if (!popup && root.hasAttribute(POPUP_ATTR)) root.removeAttribute(POPUP_ATTR);
    let el = doc.getElementById(STYLE_ID) as HTMLStyleElement | null;
    if (!el) {
      el = doc.createElement("style");
      el.id = STYLE_ID;
      doc.head.appendChild(el);
    }
    if (el.textContent !== css) el.textContent = css;
    if (paletteAccent) repaint(doc, paletteAccent, el);
    else restore(doc);
  }
  prune();
}

export function applyCss(next: string, accent: string | null) {
  css = next;
  paletteAccent = accent;
  sync();
  if (timer === undefined) timer = window.setInterval(sync, KEEPALIVE_MS);
}

export function removeCss() {
  if (timer !== undefined) {
    window.clearInterval(timer);
    timer = undefined;
  }
  css = "";
  paletteAccent = null;
  restoreAll();
  for (const { doc } of targetDocuments()) {
    doc.getElementById(STYLE_ID)?.remove();
    doc.documentElement.removeAttribute(POPUP_ATTR);
  }
}
