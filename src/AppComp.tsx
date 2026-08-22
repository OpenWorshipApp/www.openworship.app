import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/css/bootstrap.css";
import "./appTheme.css";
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

const GITHUB_URL = "https://github.com/OpenWorshipApp/open-worship-app-dt";
const YOUTUBE_URL = "https://www.youtube.com/@owf2025";

/* Mirrors the app's `SettingGeneralThemeComp`: a `bi-palette` and a select. */
function ThemeSelectComp() {
  const { theme, themeSource, setThemeSource } = useThemeSource();
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);
  return (
    <div className="d-flex align-items-center gap-1">
      <i className="bi bi-palette" title="Theme" />
      <select
        className="form-select form-select-sm app-theme-select"
        aria-label="Theme"
        value={themeSource}
        onChange={(event) => {
          setThemeSource(event.target.value as ThemeOptionType);
        }}
      >
        {themeOptions.map((option) => {
          return (
            <option key={option} value={option}>
              {option[0].toUpperCase() + option.slice(1)}
            </option>
          );
        })}
      </select>
    </div>
  );
}

function HeaderComp() {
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
       */}
      <a href="/" className="app-brand d-flex align-items-center gap-2">
        <i className="bi bi-projector-fill app-tile-icon" />
        <span className="d-none d-sm-inline">Open Worship app</span>
      </a>
      {route !== "" ? (
        <a href="/" className="app-header-link">
          <i className="bi bi-house-door-fill me-1" />
          <span className="d-none d-md-inline">Home</span>
        </a>
      ) : null}
      <div className="flex-fill" />
      <a
        href="/download"
        className="btn btn-sm btn-app-accent-outline"
        title="Download"
      >
        <i className="bi bi-box-arrow-in-down me-1" />
        Download
      </a>
      <a
        href={GITHUB_URL}
        className="app-header-link"
        target="_blank"
        rel="noopener noreferrer"
        title="Fork me on GitHub"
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
      <ThemeSelectComp />
    </div>
  );
}

function FooterComp() {
  return (
    <div className="footer app-not-selectable-text">
      <div className="app-page px-3 py-3 d-flex flex-wrap gap-3 small">
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          <i className="bi bi-github me-1" />
          Fork me on GitHub
        </a>
        <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer">
          <i className="bi bi-youtube me-1" style={{ color: "red" }} />
          YouTube
        </a>
        <a href="/help">
          <i className="bi bi-question-circle me-1" />
          Help
        </a>
        <a href="/privacy-policy">
          <i className="bi bi-shield-lock me-1" />
          Privacy Policy
        </a>
        <a href="/ai-vigilant">
          <i className="bi bi-robot me-1" />
          AI Vigilant
        </a>
        <a href="/google-translate-vigilant">
          <i className="bi bi-translate me-1" />
          Translate Vigilant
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
