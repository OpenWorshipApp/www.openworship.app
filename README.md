# www.openworship.app

The public website for **[Open Worship app](https://github.com/OpenWorshipApp/open-worship-app-dt)** — a
React + TypeScript single-page app served at [www.openworship.app](https://www.openworship.app).

It hosts the download page for the desktop app (with per-platform build detection),
a library of public-domain worship assets, and installation help.

## Pages

Routing is path-based and resolved in [RouteComp.tsx](src/RouteComp.tsx) from `window.location.pathname`
(no router library) — the hosting layer must serve `index.html` for every path.

| Path | Component | Description |
| --- | --- | --- |
| `/` | [HomeComp.tsx](src/HomeComp.tsx) | Landing page with links to downloads, shared assets, and the sister Khmer apps |
| `/download` | [DownloadComp.tsx](src/DownloadComp.tsx) | Detects the visitor's OS/CPU and recommends matching builds |
| `/shared` | [SharedComp.tsx](src/SharedComp.tsx) | Public-domain images, videos, audio, and slides |
| `/help` | [HelpComp.tsx](src/HelpComp.tsx) | Support contact |
| `/ai-vigilant` | [AIVigilantComp.tsx](src/AIVigilantComp.tsx) | Notice about AI-generated content |
| `/google-translate-vigilant` | [GoogleTranslateVigilantComp.tsx](src/GoogleTranslateVigilantComp.tsx) | Notice about machine translation |

Anything else falls through to the home page.

## How the download page works

The page reads two levels of JSON from the deployed bucket (not from this repo):

1. `/download/info.json` — a map of build keys to platform flags
   (`isWindows`, `isMac`, `isLinux`, `isArm64`, `is64System`, `isUniversal`, `isUbuntu`, `isFedora`).
2. `/download/<key>/info.json` — the detail for one build: `version`, `commitID`,
   and `installer` / `portable` arrays of `{ fileFullName, publicPath, checksum }` (sha512).

[helpers.ts](src/helpers.ts) probes the browser for the real platform — user-agent hints where available,
falling back to a WebGL `UNMASKED_RENDERER_WEBGL` check to spot Apple Silicon. Builds whose flags match
are listed under **Recommend Downloads**; the rest under **Other Downloads**. Safari can't report CPU
architecture reliably, so visitors on it get a warning banner.

Two extras worth knowing:

- **Version check** — the desktop app links here with `?mv=<version>`
  (e.g. `/download?mv=2025.06.25`), and the page compares it against the latest build to report
  up-to-date or outdated. See `checkIsVersionOutdated` in [helpers.ts](src/helpers.ts).
- **macOS instructions** — [MacInstructionComp.tsx](src/MacInstructionComp.tsx) shows the
  `xattr -dr com.apple.quarantine` steps, with Apple-Silicon and Intel PDF walkthroughs under
  [public/instruction/](public/instruction/).

During local development `rootUrl` points at `https://www.openworship.app`, so the download and
shared data come from production while the UI runs on localhost.

## Getting started

Requires Node.js 20.19+ or 22.12+ (Vite 7).

```bash
npm install
npm run dev      # http://localhost:3002
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on port 3002 |
| `npm run build` | `tsc -b` then `vite build` into `dist/` |
| `npm run lint` | ESLint over the repo |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run release` | Build and deploy — see below |

## Deploying

`npm run release` runs [bash/release.sh](bash/release.sh), which sources `.env`, builds, and then hands
`dist/` to [push.mjs](push.mjs). That uploads every file to `s3://<bucket>/www/...` with the correct
content type (retrying up to 3 times per file) and issues a CloudFront invalidation for `/*`.

Copy [.env-example](.env-example) to `.env` and fill in:

```
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=
AWS_BUCKET_NAME=
AWS_DISTRIBUTION_ID=
```

`.env` is gitignored — keep the credentials out of the repo.

Two files are deployed by hand rather than by the script:

- [root/index.html](root/index.html) — a redirect stub for the apex domain, pointing at `www.`
- [docs/assets.json](docs/assets.json) — the manifest `/shared` fetches; it is served from
  `/shared/assets.json` alongside the media files, which live in the bucket, not in git.

## Tech stack

React 19 · TypeScript 5.8 · Vite 7 · Bootstrap 5 + Bootstrap Icons · AWS SDK v3 (S3 + CloudFront)

## Related

- [open-worship-app-dt](https://github.com/OpenWorshipApp/open-worship-app-dt) — the desktop app itself
- [editor-km.openworship.app](https://editor-km.openworship.app) — Khmer Editor (beta)
- [lyric-km.openworship.app](https://lyric-km.openworship.app) — Open Lyric, Khmer (beta)
- [biblenote-km.openworship.app](https://biblenote-km.openworship.app) — Khmer BibleNote (beta)
- [YouTube @owf2025](https://www.youtube.com/@owf2025) — install walkthroughs

Questions: [info@openworship.app](mailto:info@openworship.app)
