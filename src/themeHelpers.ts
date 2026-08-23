/*
 * The web counterpart of the app's `src/others/themeHelpers.tsx`.
 *
 * Same three options, same names, same `data-bs-theme` output -- so someone
 * who knows one file knows the other. Two things differ, both forced by the
 * platform: the desktop console round-trips the choice through Electron
 * (`main:app:get-theme`) where the site has `localStorage`, and it broadcasts
 * changes on its own `EventHandler` where the site uses an external store.
 * The broadcast matters either way: the header's picker and the shell that
 * wears the theme are separate components, and a per-component `useState`
 * would let them disagree.
 */
import { useSyncExternalStore } from "react";

export const themeOptions = ["light", "dark", "system"] as const;
export type ThemeOptionType = (typeof themeOptions)[number];

const STORAGE_KEY = "app:theme-source";

function readThemeSourceSetting(): ThemeOptionType {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (themeOptions.includes(stored as ThemeOptionType)) {
      return stored as ThemeOptionType;
    }
  } catch (error) {
    // Private mode / blocked site data. Falling back to "system" is right: it
    // is the only option that needs no storage to be correct.
    console.error("Failed to read the theme setting:", error);
  }
  return "system";
}

// Cached so every render is not a `localStorage` hit, and so the value stays
// stable for `useSyncExternalStore` (which compares snapshots by identity).
let themeSourceSettingCache: ThemeOptionType | null = null;

export function getThemeSourceSetting(): ThemeOptionType {
  themeSourceSettingCache ??= readThemeSourceSetting();
  return themeSourceSettingCache;
}

function getSystemDarkMatcher() {
  if (!globalThis.matchMedia) {
    return null;
  }
  return globalThis.matchMedia("(prefers-color-scheme: dark)");
}

export function checkIsDarkMode(themeSource?: ThemeOptionType) {
  themeSource ??= getThemeSourceSetting();
  if (themeSource === "system" && getSystemDarkMatcher()?.matches) {
    return true;
  }
  return themeSource === "dark";
}

const listeners = new Set<() => void>();

function notifyThemeChanged() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setThemeSource(newThemeSource: ThemeOptionType) {
  themeSourceSettingCache = newThemeSource;
  try {
    localStorage.setItem(STORAGE_KEY, newThemeSource);
  } catch (error) {
    // The choice still applies to this page; it just will not outlive it.
    console.error("Failed to persist the theme setting:", error);
  }
  notifyThemeChanged();
}

// An OS-level switch only moves the app while the choice is "system"; an
// explicit light/dark must not be overridden by the OS. `checkIsDarkMode`
// already encodes that, so re-reading through it on every change is enough.
getSystemDarkMatcher()?.addEventListener("change", notifyThemeChanged);

// Another tab changing the setting is the same event as this one changing it.
globalThis.addEventListener?.("storage", (event) => {
  if (event.key !== null && event.key !== STORAGE_KEY) {
    return;
  }
  themeSourceSettingCache = null;
  notifyThemeChanged();
});

export function useThemeSource() {
  const themeSource = useSyncExternalStore(
    subscribe,
    getThemeSourceSetting,
    // Server snapshot -- unused today (the site is client-rendered), but it is
    // what keeps this hook safe if the pages are ever prerendered.
    () => "system" as ThemeOptionType,
  );
  const isDarkMode = useSyncExternalStore(
    subscribe,
    () => checkIsDarkMode(themeSource),
    () => false,
  );
  const theme = isDarkMode ? "dark" : "light";
  return { theme, themeSource, setThemeSource } as const;
}

export function useIsDarkMode() {
  const { theme } = useThemeSource();
  return theme === "dark";
}

/*
 * `index.html` paints the shell before React mounts, using the same rule as
 * `checkIsDarkMode`, so there is no light flash on a dark-themed reload. This
 * keeps `document.documentElement` in step once the choice can change.
 */
export function applyThemeToDocument(theme: "light" | "dark") {
  document.documentElement.setAttribute("data-bs-theme", theme);
  document.documentElement.style.colorScheme = theme;
}
