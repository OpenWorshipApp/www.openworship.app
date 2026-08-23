import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/css/bootstrap.css";
import "./appTheme.css";
import "./lang/lang.css";
import "./App.css";

import { useEffect } from "react";

import RouteComp from "./RouteComp";
import { useRoute } from "./helpers";
import {
  applyThemeToDocument,
  themeOptions,
  useThemeSource,
  type ThemeOptionType,
} from "./themeHelpers";
import {
  languageMetas,
  setCurrentLocale,
  useLocale,
  useTran,
  type LocaleType,
} from "./lang/langHelpers";

const GITHUB_URL = "https://github.com/OpenWorshipApp/open-worship-app-dt";
const YOUTUBE_URL = "https://www.youtube.com/@owf2025";

/* Mirrors the app's `SettingGeneralThemeComp`: a `bi-palette` and a select. */
function ThemeSelectComp() {
  const tran = useTran();
  const { theme, themeSource, setThemeSource } = useThemeSource();
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);
  return (
    <div className="d-flex align-items-center gap-1">
      <i className="bi bi-palette" title={tran("Theme")} />
      <select
        className="form-select form-select-sm app-theme-select"
        aria-label={tran("Theme")}
        value={themeSource}
        onChange={(event) => {
          setThemeSource(event.target.value as ThemeOptionType);
        }}
      >
        {themeOptions.map((option) => {
          const label = option[0].toUpperCase() + option.slice(1);
          return (
            <option key={option} value={option}>
              {tran(label)}
            </option>
          );
        })}
      </select>
    </div>
  );
}

/*
 * The app's `SettingGeneralLanguageComp` is a row of flag buttons inside a
 * settings panel; the site has no settings panel, so this is a select in the
 * header beside the theme one.
 *
 * The rule it keeps is the important one: each option renders the language's
 * `nativeName`, never `tran(name)`. Translating the list into whatever locale
 * happens to be in force is what strands someone who landed in a script they
 * cannot read -- and they are exactly the person reaching for this control.
 */
function LanguageSelectComp() {
  const tran = useTran();
  const locale = useLocale();
  return (
    <div className="d-flex align-items-center gap-1">
      <i className="bi bi-translate" title={tran("Language")} />
      <select
        className="form-select form-select-sm app-theme-select"
        aria-label={tran("Language")}
        value={locale}
        onChange={(event) => {
          setCurrentLocale(event.target.value as LocaleType);
        }}
      >
        {/*
         * `languageMetas`, not `getAllLangsAsync()`: the latter loads every
         * language's dictionary and font just to fill in a dropdown, which
         * cost an English visitor both Battambang faces on every page.
         */}
        {languageMetas.map((meta) => {
          return (
            <option
              key={meta.locale}
              value={meta.locale}
              title={meta.name}
              /*
               * The option's own text is in that language, so it is tagged as
               * such. Without this the browser picks a font for `ខ្មែរ` using
               * the PAGE's language, and on an English page with no Khmer
               * face loaded that is how the one legible way back turns into
               * a row of tofu boxes.
               */
              lang={meta.langCode}
            >
              {meta.nativeName}
            </option>
          );
        })}
      </select>
    </div>
  );
}

function HeaderComp() {
  const tran = useTran();
  const route = useRoute();
  return (
    <div
      id="app-header"
      className={
        "app-highlight-border-bottom app-not-selectable-text" +
        " d-flex align-items-center flex-wrap gap-2 px-2 px-md-3 py-1"
      }
    >
      {/*
       * A `bi` mark rather than `logo512.png`. That file is still the app's
       * placeholder ("PSA.150.6" on flat magenta -- its own html files carry
       * a `TODO: change logo192.png`), and its magenta is the hue the design
       * system reserves for on-air content, so as site chrome it would make
       * the loudest thing on every page the one colour that is supposed to
       * mean "this is live". Swap this for the real mark when there is one.
       *
       * Two glyphs, not one. The app is a projector and it is a Bible -- the
       * console's two detached windows are literally Slide Editor and Bible
       * Reader -- and a single mark has to pick one of those and be wrong
       * about the other half of the app all day. This one turns between them
       * instead; the flip itself is in `App.css`.
       *
       * The `aria-label` is what the link is called under `sm`, where the
       * name beside the mark is hidden and the anchor would otherwise have
       * nothing in it a screen reader could announce.
       */}
      <a
        href="/"
        className="app-brand d-flex align-items-center gap-2"
        aria-label="Open Worship app"
      >
        <span className="app-brand-mark app-tile-icon" aria-hidden="true">
          <i className="bi bi-projector-fill app-brand-face" />
          <i className="bi bi-book-fill app-brand-face app-brand-face-back" />
        </span>
        <span className="d-none d-sm-inline">Open Worship app</span>
      </a>
      {route !== "" ? (
        <a href="/" className="app-header-link">
          <i className="bi bi-house-door-fill me-1" />
          <span className="d-none d-md-inline">{tran("Home")}</span>
        </a>
      ) : null}
      <div className="flex-fill" />
      <a
        href="/download"
        className="btn btn-sm btn-app-accent-outline"
        title={tran("Download")}
      >
        <i className="bi bi-box-arrow-in-down me-1" />
        {tran("Download")}
      </a>
      <a
        href={GITHUB_URL}
        className="app-header-link"
        target="_blank"
        rel="noopener noreferrer"
        title={tran("Fork me on GitHub")}
      >
        <i className="bi bi-github" />
        <span className="d-none d-lg-inline ms-1">GitHub</span>
      </a>
      <a
        href={YOUTUBE_URL}
        className="app-header-link"
        target="_blank"
        rel="noopener noreferrer"
        title="YouTube"
      >
        <i className="bi bi-youtube" style={{ color: "red" }} />
        <span className="d-none d-lg-inline ms-1">YouTube</span>
      </a>
      <LanguageSelectComp />
      <ThemeSelectComp />
    </div>
  );
}

function FooterComp() {
  const tran = useTran();
  return (
    <div className="footer app-not-selectable-text">
      <div className="app-page px-3 py-3 d-flex flex-wrap gap-3 small">
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          <i className="bi bi-github me-1" />
          {tran("Fork me on GitHub")}
        </a>
        <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer">
          <i className="bi bi-youtube me-1" style={{ color: "red" }} />
          YouTube
        </a>
        <a href="/help">
          <i className="bi bi-question-circle me-1" />
          {tran("Help")}
        </a>
        <a href="/privacy-policy">
          <i className="bi bi-shield-lock me-1" />
          {tran("Privacy Policy")}
        </a>
        <a href="/ai-vigilant">
          <i className="bi bi-robot me-1" />
          {tran("AI Vigilant")}
        </a>
        <a href="/google-translate-vigilant">
          <i className="bi bi-translate me-1" />
          {tran("Translate Vigilant")}
        </a>
        <div className="flex-fill" />
        <span className="text-muted">
          Let every thing that hath breath praise the LORD.
        </span>
      </div>
    </div>
  );
}

export default function AppComp() {
  const { theme } = useThemeSource();
  return (
    <div id="app" className="app" data-bs-theme={theme}>
      <HeaderComp />
      <div id="app-body">
        <div className="app-page p-2 p-md-3">
          <RouteComp />
        </div>
      </div>
      <FooterComp />
    </div>
  );
}
