/*
 * The website's i18n core, built to mirror the desktop app's
 * `src/lang/langHelpers.ts` -- same `tran()`, same "the English source string
 * IS the key" convention, same lazy per-language module, same
 * `sanitizeTranKey`. Someone who knows that file knows this one.
 *
 * Four things differ, each because the web is not Electron:
 *
 *  1. The locale is persisted in `localStorage`, not through the app's
 *     settings IPC.
 *  2. First-time visitors are matched against `navigator.languages`. The app
 *     can afford to default to English and wait for a trip to Settings; a
 *     Khmer speaker who lands on this page in English has to find a picker
 *     they cannot read, so we guess first and let them override.
 *  3. Interpolation takes NAMED placeholders (`{name}`), where the app takes a
 *     positional array. Word order is the reason: Khmer does not order a
 *     sentence the way English does, so a positional slot forces the
 *     translator to keep the English order or lose the value. `{name}` can
 *     move anywhere in the string.
 *  4. Changing the locale re-renders instead of asking for a restart, so the
 *     `tran` a component uses comes from `useTran()` and is bound to the
 *     current locale (see the note on that hook).
 */
import { useCallback, useSyncExternalStore } from "react";

export const DEFAULT_LANG_CODE = "en";
export const supportedLangCodes = [DEFAULT_LANG_CODE, "km"] as const;

export const DEFAULT_LOCALE = "en-US";
export const supportedLocales = [DEFAULT_LOCALE, "km-KH"] as const;

export type LocaleType = (typeof supportedLocales)[number];
export type LangCodeType = (typeof supportedLangCodes)[number];

/*
 * The app carries a ~250-entry locale table because it has to recognise the
 * locale stamped on any Bible module a user imports. This site only ever
 * serves its own UI, so the map is exactly the locales it ships. Adding a
 * language is: add the locale here, add `data/<code>/index.ts`.
 */
const LOCALE_TO_LANG_CODE: Record<LocaleType, LangCodeType> = {
  "en-US": "en",
  "km-KH": "km",
};

export type LanguageMetaType = {
  locale: LocaleType;
  langCode: LangCodeType;
  name: string;
  nativeName: string;
};

/*
 * Just enough to draw the picker, held statically and deliberately kept apart
 * from `LanguageDataType`.
 *
 * The picker has to name every language, and a language's full module carries
 * its dictionary and its `@font-face` block. Building the list from
 * `getAllLangsAsync()` therefore loaded EVERY language on every page --
 * measured: an English visitor downloaded both Battambang faces, 227KB, to
 * render one word in a dropdown they may never open. A name and a native name
 * are a few dozen bytes and belong here instead.
 *
 * Keep in step with `data/<code>/index.ts`; the test of correctness is that
 * `nativeName` matches what that module reports.
 */
export const languageMetas: readonly LanguageMetaType[] = [
  { locale: "en-US", langCode: "en", name: "English", nativeName: "English" },
  { locale: "km-KH", langCode: "km", name: "Khmer", nativeName: "ខ្មែរ" },
];

// Written in each language's OWN script -- see `nativeName` in `LanguageDataType`.
export const rtlLangCodes: readonly string[] = [
  "ar",
  "arc",
  "dv",
  "fa",
  "he",
  "ps",
  "ur",
];

export type LanguageDataType = {
  locale: LocaleType;
  langCode: LangCodeType;
  /** English name, for `title` attributes and for anyone reading the code. */
  name: string;
  /**
   * The language's name written in ITS OWN script -- `ខ្មែរ`, not `Khmer`.
   *
   * The picker has to stay legible to someone who cannot read the locale
   * currently in force, which is exactly the person who needs it: a mis-click
   * or a shared machine leaves them in a script they do not read, and a list
   * translated into that script offers them no way back. So the picker
   * renders THIS, never `tran(name)`.
   */
  nativeName: string;
  flagSVG: string;
  /** Digits 0-9 in this language's numerals, index-aligned. */
  numList: string[];
  /** Keys are already run through `sanitizeTranKey`. */
  dictionary: Record<string, string>;
  /** Does this text appear to be in this language? */
  checkIsThisLang: (text: string) => boolean;
  /**
   * `@font-face` rules for the language's own script, injected into the head
   * only once the language is actually selected -- an English visitor should
   * not pay for a Khmer font they will never see.
   */
  genCss?: () => string;
  /** Family name the injected `@font-face` publishes, if any. */
  fontFamily?: string;
};

const LOCALE_STORAGE_KEY = "app:language-locale";

export function checkIsValidLocale(text: unknown): text is LocaleType {
  return supportedLocales.includes(text as LocaleType);
}

export function getLangCode(locale: LocaleType): LangCodeType {
  return LOCALE_TO_LANG_CODE[locale] ?? DEFAULT_LANG_CODE;
}

export function checkIsRtl(locale: LocaleType) {
  return rtlLangCodes.includes(getLangCode(locale));
}

/*
 * The browser's language list, mapped onto what we ship. `navigator.languages`
 * is ordered by the user's own preference, so the FIRST match wins rather than
 * the first locale we happen to support. A bare `km` (no region) has to match
 * `km-KH`, which is why this compares language subtags and not whole strings.
 */
function detectLocaleFromBrowser(): LocaleType | null {
  const preferred = globalThis.navigator?.languages ?? [];
  for (const tag of preferred) {
    const langCode = tag.split("-")[0]?.toLowerCase();
    const match = supportedLocales.find((locale) => {
      return getLangCode(locale) === langCode;
    });
    if (match !== undefined) {
      return match;
    }
  }
  return null;
}

let localeCache: LocaleType | null = null;

export function getCurrentLocale(): LocaleType {
  if (localeCache !== null) {
    return localeCache;
  }
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (checkIsValidLocale(stored)) {
      localeCache = stored;
      return localeCache;
    }
  } catch (error) {
    // Private mode / blocked site data. Detection below still works, and the
    // choice simply will not outlive the page.
    console.error("Failed to read the locale setting:", error);
  }
  // No stored choice: this is a first visit, so guess from the browser.
  localeCache = detectLocaleFromBrowser() ?? DEFAULT_LOCALE;
  return localeCache;
}

const listeners = new Set<() => void>();

function notifyLocaleChanged() {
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

/*
 * `lang` drives more than styling. It is what lets the browser break Khmer
 * lines at word boundaries -- Khmer is written without spaces, so without the
 * attribute the text is one unbreakable run that overflows its container. It
 * is also what a screen reader reads to pick a voice.
 */
export function applyLocaleToDocument(locale: LocaleType) {
  const langCode = getLangCode(locale);
  document.documentElement.setAttribute("lang", langCode);
  document.documentElement.setAttribute(
    "dir",
    checkIsRtl(locale) ? "rtl" : "ltr",
  );
}

export async function setCurrentLocale(locale: LocaleType) {
  if (!checkIsValidLocale(locale)) {
    locale = DEFAULT_LOCALE;
  }
  // Load BEFORE flipping the locale: switching first would render one frame
  // of Khmer-selected-but-English-text, then re-render when the module lands.
  await getLangDataAsync(locale);
  localeCache = locale;
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch (error) {
    console.error("Failed to persist the locale setting:", error);
  }
  applyLocaleToDocument(locale);
  notifyLocaleChanged();
}

// -- Language data loading ---------------------------------------------------

const langCache = new Map<string, LanguageDataType>();

export function getLangData(localeOrLangCode: string): LanguageDataType | null {
  return langCache.get(localeOrLangCode) ?? null;
}

/*
 * Injected as one `<style>` per language and keyed by id, so re-selecting a
 * language does not stack duplicate `@font-face` blocks in the head.
 */
export function initLangCss(langData: LanguageDataType) {
  if (langData.genCss === undefined) {
    return;
  }
  const elementId = `lang-${langData.langCode}`;
  let styleElement = document.querySelector(`style#${elementId}`);
  if (styleElement === null) {
    styleElement = document.createElement("style");
    styleElement.id = elementId;
    document.head.appendChild(styleElement);
  }
  styleElement.innerHTML = langData.genCss();
}

async function fetchLangData(langCode: LangCodeType) {
  // The literal-ish path keeps Vite able to see every candidate at build time
  // and split each language into its own chunk.
  switch (langCode) {
    case "km":
      return (await import("./data/km/index")).default;
    case "en":
      return (await import("./data/en/index")).default;
    default:
      return null;
  }
}

export async function getLangDataAsync(locale: LocaleType) {
  const cached = langCache.get(locale);
  if (cached !== undefined) {
    return cached;
  }
  const langCode = getLangCode(locale);
  const langData = await fetchLangData(langCode);
  if (langData === null) {
    return null;
  }
  langCache.set(locale, langData);
  langCache.set(langCode, langData);
  initLangCss(langData);
  return langData;
}

/**
 * Every language's FULL data, which means loading every language's module.
 *
 * Not what a picker wants -- use `languageMetas` for that. This is here for a
 * caller that genuinely needs all the dictionaries at once (a translation
 * coverage check, say), and it is deliberately the awkward option.
 */
export async function getAllLangsAsync() {
  const allLangData = await Promise.all(
    supportedLocales.map((locale) => getLangDataAsync(locale)),
  );
  return allLangData.filter((data) => data !== null);
}

/**
 * Load the active locale before the first render. Called from `main.tsx`:
 * without it the first paint is English even for a Khmer visitor, and the
 * whole page then swaps under them once the module resolves.
 */
export async function initLang() {
  const locale = getCurrentLocale();
  applyLocaleToDocument(locale);
  await getLangDataAsync(locale);
}

// -- Translation -------------------------------------------------------------

/*
 * Identical to the app's, and the reason both are needed: source strings are
 * written inline in JSX, where casing and stray whitespace drift ("Download"
 * vs "download ") without anyone noticing. Sanitising both sides means a
 * dictionary entry keeps matching.
 */
export function sanitizeTranKey(key: string) {
  return key.trim().toLowerCase();
}

// " a b " -> "a b", but " a  b " keeps its inner run. Lets a source string
// carry deliberate padding without the padding becoming part of the key.
const PADDING_REGEX = /^([ \n]*)([^ \n].*[^ \n]|[^ \n])([ \n]*)$/;

const isDev = import.meta.env.DEV;

export type TranParamsType = Record<string, string | number>;

function interpolate(text: string, params?: TranParamsType) {
  if (params === undefined) {
    return text;
  }
  return text.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key];
    if (value === undefined) {
      if (isDev) {
        throw new Error(
          `Missing interpolation parameter "${key}" for text "${text}".`,
        );
      }
      return match;
    }
    return `${value}`;
  });
}

function lookUp(text: string, locale: LocaleType) {
  if (locale === DEFAULT_LOCALE) {
    return text;
  }
  const langData = getLangData(locale);
  if (langData === null) {
    // Only reachable before `initLang` resolves, or if a module failed to
    // load. English is a usable answer; a crash is not.
    if (isDev) {
      console.warn(`Language data for locale ${locale} is not loaded yet.`);
    }
    return text;
  }
  const value = langData.dictionary[sanitizeTranKey(text)];
  if (value === undefined) {
    /*
     * Loud in dev, silent in production. A missing translation is a content
     * bug that should be impossible to miss while working, and equally should
     * never blank out a live page -- so the source English is what ships.
     */
    if (isDev) {
      console.warn(
        `Translation for "${text}" not found in locale ${locale}. ` +
          `Add it to src/lang/data/${getLangCode(locale)}/index.ts.`,
      );
    }
    return text;
  }
  return value;
}

/**
 * Translate `text` into the current locale.
 *
 * NOT reactive: it reads the locale at call time, so a component that calls it
 * directly will keep showing the old language until something else re-renders
 * it. Inside components use `useTran()`. This form is for module scope, event
 * handlers, and anywhere there is no component to subscribe.
 */
export function tran(text: string, params?: TranParamsType): string {
  const locale = getCurrentLocale();
  const match = PADDING_REGEX.exec(text);
  if (match === null) {
    return interpolate(lookUp(text, locale), params);
  }
  const [, before, body, after] = match;
  return `${before}${interpolate(lookUp(body, locale), params)}${after}`;
}

// -- Numerals ----------------------------------------------------------------

export function toStringNum(numList: string[], value: number): string {
  return `${value}`
    .split("")
    .map((digit) => {
      const index = Number.parseInt(digit, 10);
      return Number.isNaN(index) ? digit : (numList[index] ?? digit);
    })
    .join("");
}

export function fromStringNum(numList: string[], localeNum: string) {
  const asAscii = `${localeNum}`
    .split("")
    .map((char) => {
      const index = numList.indexOf(char);
      return index > -1 ? `${index}` : char;
    })
    .join("");
  const parsed = Number.parseInt(asAscii, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Render a number in the current locale's own digits -- `៤` rather than `4`.
 *
 * Counts and versions read as foreign in Khmer otherwise. Note this returns
 * DISPLAY text: never feed it back into arithmetic, and never use it for a
 * value that has to round-trip (a checksum, a semver string a script parses).
 */
export function toLocaleNum(value: number): string {
  const locale = getCurrentLocale();
  const langData = getLangData(locale);
  if (langData === null) {
    return `${value}`;
  }
  return toStringNum(langData.numList, value);
}

// -- React bindings ----------------------------------------------------------

function getLocaleSnapshot() {
  return getCurrentLocale();
}

function getServerLocaleSnapshot(): LocaleType {
  return DEFAULT_LOCALE;
}

export function useLocale() {
  return useSyncExternalStore(
    subscribe,
    getLocaleSnapshot,
    getServerLocaleSnapshot,
  );
}

/**
 * The component-facing `tran`.
 *
 * Subscribing is what makes the switch take effect without a reload. The
 * returned function is rebuilt whenever the locale changes -- deliberately, so
 * that a `React.memo` child receiving it as a prop is not handed a stale
 * identity and skipped.
 */
export function useTran() {
  const locale = useLocale();
  return useCallback(
    (text: string, params?: TranParamsType) => {
      void locale;
      return tran(text, params);
    },
    [locale],
  );
}

/** `toLocaleNum`, subscribed. Same reasoning as `useTran`. */
export function useLocaleNum() {
  const locale = useLocale();
  return useCallback(
    (value: number) => {
      void locale;
      return toLocaleNum(value);
    },
    [locale],
  );
}

export function getLanguageTitle(locale: LocaleType) {
  return getLangData(locale)?.name ?? locale;
}
