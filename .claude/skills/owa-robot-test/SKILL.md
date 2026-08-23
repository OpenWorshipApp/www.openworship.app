---
name: owa-robot-test
description: Drive the whole www.openworship.app site in a real browser and report what works and what is broken. Use when asked to robot test, smoke test, e2e test, regression test, "test the website", "test all functionality", "check every page", or to verify a change did not break routes, downloads, shared assets, or the mac instructions. Launches the Vite + Electron dev stack, drives it over the chrome-devtools MCP, and produces a PASS/FAIL report.
---

# OWA Robot Test

End-to-end robot test of this site. You act as the robot: launch the app, walk every
route and every interactive element, watch the console and network, and report findings.

There is no test framework here and none should be added. The browser IS the test runner.

## What you need

| Piece | Value |
| --- | --- |
| Dev URL | `http://localhost:3002` |
| CDP endpoint | `http://127.0.0.1:9228` (Electron `--remote-debugging-port`) |
| Driver | `chrome-devtools` MCP tools (configured in [.mcp.json](../../../.mcp.json)) |
| Launch | `npm run dev` (concurrently: `vite --port 3002` + `electron`) |
| Data source | `rootUrl` is **production** (`https://www.openworship.app`) while on localhost — see [helpers.ts](../../../src/helpers.ts) |

Because `rootUrl` points at production in dev, download and shared data are live data.
A failure there can mean the site is fine and the bucket changed. Say which one you think it is.

## Run order

### 1. Preflight

```bash
curl -s -o /dev/null -w '%{http_code}' http://localhost:3002        # want 200
curl -s http://127.0.0.1:9228/json/version                          # want JSON
```

If either fails, start the stack in the background and wait for both to answer:

```bash
npm run dev
```

Run it with `run_in_background: true`. Electron waits up to 60s for Vite, then opens the
window. Do not poll in a sleep loop — re-check the two curls until they answer, then move on.
If you started the stack, say so in the report and leave it running unless asked to stop it.

### 2. Attach

`mcp__chrome-devtools__list_pages`, then `select_page` the one whose URL is
`http://localhost:3002/...`. **DevTools is opened by `electron.mjs`, so a `devtools://`
page will also be listed — never drive that one.**

### 3. Walk the checklist

Work through [checklist.md](checklist.md) top to bottom. For each case:

- `navigate_page` / `click` to get there
- `take_snapshot` (the a11y tree — this is your assertion surface; prefer it over screenshots)
- `wait_for` text that proves the async state landed, rather than guessing at timing
- `list_console_messages` and `list_network_requests` after each route
- `take_screenshot` only for a failure, or for a visual claim you cannot make from the snapshot

Record every case as PASS, FAIL, or SKIP with the reason. Never record a case you did not
actually drive — a case you could not reach is SKIP, not PASS.

### 4. Report

Write the report to the scratchpad and print the summary table inline. Use
[report-template.md](report-template.md). Rank FAILs first. For each FAIL give: route,
what you did, what you expected, what happened, and the console/network evidence.

Do not fix anything unless asked. This skill reports; it does not repair.

## Rules that keep the run honest

- **Assert from the snapshot, not from the code.** You have read the source; that is context,
  not evidence. A case passes because the running app did the thing.
- **Async pages settle.** `/download` and `/shared` both fetch before they render. Waiting for
  the "Loading..." text to disappear is the check, not an annoyance to skip past.
- **A console error is a finding.** Even if the page looks right. Report it with the route
  that produced it.
- **Do not click through to an actual installer download.** The links point at real multi-hundred-MB
  artifacts. Verify the `href` and that the origin answers, and stop there. `electron.mjs` auto-saves
  downloads with no dialog, so a stray click really will pull the file.
- **External links are verified by `href`, not by visiting.** Every one is `target="_blank"`;
  opening them spawns pages you then have to clean up, and third-party sites are not under test.
