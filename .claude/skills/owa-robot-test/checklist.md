# Checklist

Every case has an ID. Use the IDs in the report so a run can be compared to the previous one.

Legend: **do** = the action, **pass** = what must be true afterwards.

---

## G — Global chrome (present on every route)

Source: [AppComp.tsx](../../../src/AppComp.tsx)

| ID | Do | Pass |
| --- | --- | --- |
| G1 | Load `/` | `<title>` is `Open Worship app`, `#root` has children (React mounted) |
| G2 | Snapshot the header | Link "Fork me on Github" with `href="https://github.com/OpenWorshipApp/open-worship-app-dt"`, `target=_blank`, `rel=noopener noreferrer` |
| G3 | Snapshot the header | Link "Youtube" with `href="https://www.youtube.com/@owf2025"`, `target=_blank` |
| G4 | On `/` | "Go to Home" is **absent** (route is empty) |
| G5 | On every non-`/` route | "Go to Home" is **present**, `href="/"`, and clicking it lands on `/` |
| G6 | Any route | Bootstrap Icons loaded — the `bi-*` glyphs render, not tofu. Check via `evaluate_script`: an `i.bi` element's computed `font-family` includes `bootstrap-icons` |

## H — Home `/`

Source: [HomeComp.tsx](../../../src/HomeComp.tsx)

| ID | Do | Pass |
| --- | --- | --- |
| H1 | Load `/` | Heading "Welcome to Open Worship app beta testing home page" |
| H2 | Snapshot | Six links present: `/download`, `/shared`, `https://editor-km.openworship.app`, `https://lyric-km.openworship.app`, `https://biblenote-km.openworship.app`, `/help` |
| H3 | Click "Download" | URL is `/download`, download page renders |
| H4 | Back to `/`, click "Shared" | URL is `/shared`, shared page renders |
| H5 | Back to `/`, click "Help" | URL is `/help`, help page renders |
| H6 | Console after H1–H5 | No errors |

## R — Routing

Source: [RouteComp.tsx](../../../src/RouteComp.tsx), `useRoute` in [helpers.ts](../../../src/helpers.ts)

| ID | Do | Pass |
| --- | --- | --- |
| R1 | Navigate directly to `/download`, `/shared`, `/help`, `/ai-vigilant`, `/google-translate-vigilant` | Each deep link serves `index.html` and renders its own component — not a 404 and not Home |
| R2 | Navigate to `/no-such-page-xyz` | Falls through to Home (H1 heading), and G5 holds (route is non-empty so "Go to Home" shows) |
| R3 | Navigate to `/download/` (trailing slash) | Note the behaviour. `useRoute` returns `download/`, which matches nothing, so Home renders. Report it as a finding if that is not intended |
| R4 | `/help` then click "Go to Home" | Lands on `/`, no console error |

## D — Download `/download`

Source: [DownloadComp.tsx](../../../src/DownloadComp.tsx)

| ID | Do | Pass |
| --- | --- | --- |
| D1 | Load `/download` | "Loading..." appears then disappears; the page does not sit on it |
| D2 | Network | `GET https://www.openworship.app/download/info.json?_=<ts>` returns 200 with a JSON body |
| D3 | Network | One `GET .../download/<key>/info.json?_=<ts>` per build key, all 200 |
| D4 | Snapshot | Heading "Recommend Downloads" present |
| D5 | Snapshot | On this Windows host, at least one recommended card shows "Windows" and the `bi-windows` icon. Recommended = every flag in the card's info matches the detected system |
| D6 | Snapshot | "Other Downloads" section lists the non-matching builds (Mac/Linux). If it is missing, say whether `info.json` only had matching builds |
| D7 | One card | Shows `(version)`, an OS label, and a "Commit ID" link to `https://github.com/OpenWorshipApp/open-worship-app-dt/tree/<commitID>` |
| D8 | One card | "Installer here:" and/or "Portable zip here:" lists file links whose `href` is `<rootUrl>/<publicPath>` and whose label is the file name |
| D9 | Installer link | **Do not click.** `evaluate_script` a `fetch(href, {method:'HEAD'})`, or read the href only — 200 or 3xx passes, 403/404 is a FAIL |
| D10 | One card | A sha512 checksum string is shown next to a "Checksum" link to `https://en.wikipedia.org/wiki/Checksum` |
| D11 | Click the `bi-copy` icon next to a checksum | Icon turns green (inline `color: green`) |
| D12 | Wait ~6s after D11, then `list_console_messages` | **Suspect case.** The handler re-reads `event.currentTarget` inside a 5s `setTimeout`; React nulls `currentTarget` after the handler returns. A `TypeError: Cannot read properties of null` here is a real FAIL, not noise |
| D13 | Safari banner | The Electron UA is Chrome, so the red "Safari Browser fail to detect Apple CPU architecture" alert must be **absent** |
| D14 | Retry button | Only shown on fetch failure. If nothing failed, SKIP — do not fake a failure unless asked to test offline behaviour |

### D-V — Version check (`?mv=`)

`checkIsVersionOutdated` in [helpers.ts](../../../src/helpers.ts); the compared version is the
**recommended** card's version.

| ID | Do | Pass |
| --- | --- | --- |
| DV1 | `/download?mv=2000.01.01` | Line reads `(2000.01.01) Your Version is Outdated` in `.text-danger` |
| DV2 | `/download?mv=2999.12.31` | Reads `(2999.12.31) Your Version is Up-to-date` in `.text-success` |
| DV3 | `/download?mv=<exact version of the recommended build>` | Reads "Up-to-date" (equal versions are not outdated) |
| DV4 | `/download` with no `mv` | No version line at all |
| DV5 | `/download?mv=garbage` | Does not crash the page; note what it reports |

### D-M — Mac instructions

Source: [MacInstructionComp.tsx](../../../src/MacInstructionComp.tsx)

On a Windows host the panel is hidden by default (it auto-opens only for Mac visitors), and the
lightbulb toggle renders only on **Mac** cards — which live under "Other Downloads" here.

| ID | Do | Pass |
| --- | --- | --- |
| DM1 | On `/download`, find a Mac card | It has a lightbulb toggle (`bi-lightbulb`); Windows/Linux cards do not |
| DM2 | Click the lightbulb | The red instruction panel appears at the top of the page; icon becomes `bi-lightbulb-fill` and green |
| DM3 | Panel content | Numbered steps 1–5, and both commands verbatim: `xattr -dr com.apple.quarantine "/Applications/Open Worship app.app"` and `xattr -cr "/Applications/Open Worship app.app"` |
| DM4 | Panel iframe | `src` is `/instruction/intel/instruction.pdf#toolbar=0&navpanes=0&scrollbar=0` on a non-ARM host (`/instruction/arm/...` on ARM); the request returns 200 |
| DM5 | Click "Open in PDF Viewer" | A new page/tab opens on the PDF. Close it with `close_page` and re-`select_page` the app before continuing |
| DM6 | Click the lightbulb again | Panel hides; icon back to `bi-lightbulb` and yellow |

## S — Shared `/shared`

Source: [SharedComp.tsx](../../../src/SharedComp.tsx), manifest shape in [docs/assets.json](../../../docs/assets.json)

| ID | Do | Pass |
| --- | --- | --- |
| S1 | Load `/shared` | "Loading..." resolves; heading "Shared" renders |
| S2 | Network | `GET https://www.openworship.app/shared/assets.json?_=<ts>` returns 200 |
| S3 | Snapshot | The green public-domain notice is present |
| S4 | Snapshot | Four section headings with ids: `#images`, `#videos`, `#audio`, `#slides` |
| S5 | Each section | Item count matches the corresponding array length in the fetched manifest — read the manifest with `evaluate_script` rather than trusting the repo copy, which is only the deploy source |
| S6 | Images | `evaluate_script` over `img` — every one has `naturalWidth > 0` (actually decoded, not a broken icon) |
| S7 | Videos | Every `video` has `controls`, and `readyState > 0` or a `loadedmetadata`/`canplay` event fires within a few seconds |
| S8 | Audio | Same as S7 for `audio`, plus `duration > 0` once metadata loads |
| S9 | Slides | Each slide renders as a name plus a "view/download" link only (no player) — that is by design |
| S10 | Any item | The "view/download" link has `download`, `target=_blank`, `rel=noopener noreferrer`, and `href` = `<rootUrl>/shared/<filePath>` — names with spaces such as `Blue Motion.mp4` must still resolve (200 on HEAD) |
| S11 | Click a "Copy URL" button | Its label changes to "Copied!" |
| S12 | Wait ~3s after S11 | Label reverts to "Copy URL". If it stays "Copied!" or the button empties, that is a FAIL |
| S13 | Console after S1–S12 | No errors. A clipboard permission error here is a FAIL worth reporting — the page also raises an `alert()` on copy failure, so watch for a dialog (`handle_dialog` if one blocks you) |

## P — Static pages

| ID | Do | Pass |
| --- | --- | --- |
| P1 | `/help` | Heading "Help", and a `mailto:info@openworship.app` link ([HelpComp.tsx](../../../src/HelpComp.tsx)) |
| P2 | `/ai-vigilant` | Heading "AI Vigilant" plus the review-AI-output paragraph ([AIVigilantComp.tsx](../../../src/AIVigilantComp.tsx)) |
| P3 | `/google-translate-vigilant` | Heading "Google Translate Vigilant" plus the machine-translation paragraph ([GoogleTranslateVigilantComp.tsx](../../../src/GoogleTranslateVigilantComp.tsx)) |
| P4 | Each of the three | G5 holds — "Go to Home" is present and works |

## A — Assets and document head

| ID | Do | Pass |
| --- | --- | --- |
| A1 | Any route, network log | `/favicon.ico` returns 200 |
| A2 | Any route, network log | `/manifest.json` returns 200 and parses as JSON |
| A3 | Any route, network log | **Known suspect:** [index.html](../../../index.html) links `/vite.svg`, which is not in [public/](../../../public/). Confirm whether it 404s (or gets the SPA fallback HTML under an icon MIME type) and report it |
| A4 | `/fedora-logo.png` | 200, and it renders on any Fedora build card in "Other Downloads" |
| A5 | `/robots.txt` | 200, `Disallow:` empty (crawling allowed) |

## V — Viewport

| ID | Do | Pass |
| --- | --- | --- |
| V1 | `resize_page` to 390x844, load `/` | No horizontal scrollbar: `document.documentElement.scrollWidth <= clientWidth` |
| V2 | 390x844 on `/shared` | The "Copy URL" label is hidden (`d-none d-md-inline`), only the copy icon shows; cards still stack readably |
| V3 | 390x844 on `/download` | Cards wrap instead of overflowing; the checksum box scrolls inside its own 200px container |
| V4 | Restore to 1280x800 | Layout returns to normal — leave the window in this state |

## C — Whole-run health

| ID | Do | Pass |
| --- | --- | --- |
| C1 | After the full walk, `list_console_messages` | No `error`-level messages other than ones already reported as their own FAIL |
| C2 | After the full walk, `list_network_requests` | No 4xx/5xx other than ones already reported |
| C3 | `npm run lint` | Exit 0. Report the rule and location for anything it flags |
| C4 | `npm run build` | Exit 0 — `tsc -b` then `vite build`. This catches type errors the dev server tolerates |

C3 and C4 are static checks, not browser cases. Run them together once the browser walk is
finished, and list them in the report under their own heading.
