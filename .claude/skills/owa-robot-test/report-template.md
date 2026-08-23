# Report format

Write the full report to the scratchpad as `owa-robot-test-<yyyy-mm-dd-hhmm>.md`, then print
the summary table and the FAIL section inline in the chat. Do not print the whole per-case
table in chat — the file holds that.

---

## Structure

```markdown
# OWA robot test — <date/time>

Commit: <git rev-parse --short HEAD> on <branch>
Stack: vite :3002 + electron :9228 (started by this run / already running)
Data source: https://www.openworship.app (production, as always in dev)

| Group | Pass | Fail | Skip |
| --- | --- | --- | --- |
| G Global | 6 | 0 | 0 |
| H Home | ... | | |
| R Routing | | | |
| D Download | | | |
| DV Version check | | | |
| DM Mac instructions | | | |
| S Shared | | | |
| P Static pages | | | |
| A Assets | | | |
| V Viewport | | | |
| C Health | | | |
| **Total** | | | |

## Failures

### D12 — TypeError after checksum copy
- **Route:** /download
- **Did:** clicked the copy icon on the first recommended build, waited 6s
- **Expected:** icon reverts to default colour, console clean
- **Got:** icon stayed green; `Uncaught TypeError: Cannot read properties of null (reading 'style')`
- **Evidence:** console message at <ts>; DownloadComp.tsx:151 setTimeout callback
- **Verdict:** app bug (not a data or environment problem)

## Skipped

| ID | Why |
| --- | --- |
| D14 | Retry button never rendered — no fetch failed this run |

## Static checks

- `npm run lint` — exit 0
- `npm run build` — exit 0 (tsc -b + vite build, dist/ written)

## All cases

<the full ID / result / note table>
```

## Rules for the report

- **Every FAIL names a verdict**: app bug, live-data change, environment, or flaky. A reader
  should not have to guess whether to open the editor or check the S3 bucket.
- **Counts must reconcile.** Pass + Fail + Skip = the number of cases in [checklist.md](checklist.md).
- **A case you did not run is SKIP with a reason.** Never a silent omission and never a PASS.
- **Quote the evidence, do not describe it.** Paste the console line and the request URL/status.
- **No fixes in the report.** A one-line "likely cause" per failure is useful; a patch is not
  this skill's job unless the user asks for one afterwards.
