# Autorecorder

Automated screen-recording suite for CopilotKit framework integrations. It
produces one demo video per documentation page: read the doc, switch to VS Code
and show the code that implements it, switch to the browser and drive the live
feature. The clips are silent — the pacing carries them, and there is no audio
stage in the pipeline.

Currently configured for **Agent Spec + React**: the pages of
https://docs.copilotkit.ai/agent-spec, one route each in the Next.js
app (`../frontend`). Only the pages that are ✅ in `../assignment.json` are
filmed.

> **Porting this to another framework?** Read **[ADAPT.md](../.qa/recorder/ADAPT.md)** first. It
> is written for the person or agent doing the port, and it is the contract the
> `doctor` command enforces.

---

## Run it

Every service must be up first — the recorder refuses to start otherwise, because
a video of a dead page is worse than no video.

```bash
bash ../start-all.sh      # Agent Spec agents 8590, Next.js 3390
```

Then:

```bash
cd autorecorder
npm ci
npx playwright install chromium

npm run doctor            # is the configuration sane?
npm run record:list       # what is registered
npm run record -- --quickstart
npm run record            # every working page, in order
```

| Flag | Effect |
|---|---|
| `--list`, `--help` | Print every registered route and exit |
| `--doctor` | Validate the configuration; exits 1 on error |
| `--doctor --online` | Also probe every doc/demo URL and the selectors (`npm run doctor:online`) |
| `--<page-id>` | Record one page — `--quickstart`, `--voice` |
| `--page=<id>` | Same thing, explicit form |
| `--filter=<query>` | Record every page whose id or name contains the query |
| `--force` | Record even if the pre-flight health check fails |

Videos land in `videos/` as `AGENTSPEC-react-<NN>-<name>.mp4` (prefix from
`config/project.config.ts`), 1920×1080, ~25fps (Playwright's capture rate; it is
not configurable).

**`videos/` is gitignored on purpose.** Recordings are build output — reproducible
from this folder plus `npm run record` — and committing them bloats `.git` on
every re-record. Publish them as release assets or to a bucket. Keep this policy
when you copy the folder into another repo.

---

## Scope in this repo

Every page is registered in `config/pages.config.ts` (the quickstart there, the
rest grouped in `pages-a.ts`, `pages-b.ts`, `pages-c.ts`; every page agent is a path
on the one agent server, port 8590) with its route in `../frontend/app/`. The
demo lives directly on the route (`demoSuffix` is `''`).

Most pages use the standard take: type the prompt, wait for the reply. The ones
that differ have a handler in `actions/index.ts`:

| Page | How its take differs |
|---|---|
| Voice | the prompt is spoken through a fake mic (`assets/voice-prompt.wav`), not typed |
| Multimodal | the doc's attach path (+ button, pick a file), then the prompt |
| Generative UI, A2UI, Open Generative UI | the take waits for the run to end and the generated UI to render |
| Threads Drawer, Headless Threads | chat once, then the thread list is checked |
| Programmatic Control | clicks the page's "Run agent" button |
| Threads Drawer, Headless Threads | drive the thread list as well as the chat |
| Generative UI pages (components, A2UI, Open Generative UI, MCP Apps) | the reply is a rendered surface, card or app iframe, not text |
| Headless UI and the declarative UI pages | the doc's own input, sent with the keyboard |
| Programmatic Control, State Streaming, State Rendering | wait for the agent-driven UI change, not only the reply |

Pages that are not ✅ stay registered so `probe` can run them; `record` skips
them and says why.

---

## Tracking recordings

Clips are **not** in git, and every run overwrites the same filenames in place
— so nothing about the files themselves says which are fresh. `npm run manifest`
is what closes that gap:

```bash
npm run record            # produces the clips
npm run manifest          # records their state — run this straight after
```

It writes two committed files next to the (uncommitted) videos:

| File | For |
|---|---|
| `videos/manifest.json` | source of truth — per clip: mtime, size, sha256, the source files it shows, and a hash of those files plus the page definition |
| `videos/MANIFEST.md` | the same thing as a table, readable on GitHub |

Commit both. **The diff on those files is the record of what a run changed.**

| Status | Means |
|---|---|
| ✅ current | clip matches the code it shows |
| 🆕 new | the clip changed since the last manifest — this run re-recorded it |
| ⚠️ stale | a source file was modified *after* the clip was recorded |
| ⚠️ drifted | mtimes look fine but the source content hash moved (mtimes all reset on a fresh clone, which hides staleness — this catches it) |
| ❌ missing | a registered page with no clip on disk |

A clip is judged against the files it actually puts on screen — its `ideFile` and
any `extraTabs` — plus its own page definition, so changing a prompt or a
highlighted line range marks it stale exactly as an edit to the code does.

`npm run manifest:check` prints without writing and exits 1 if anything is stale
or missing, which is the form to use from a script.

**What it does not tell you: whether the run passed.** Playwright saves the video
even when a page fails, so a clip from a failed run still looks current. Freshness
and correctness are different questions — the run summary answers the second one.

---

## Only working pages are filmed

`npm run record` films only the pages whose entry in `../assignment.json` has
status ✅ (`core/working.ts`, matched by `docPath`), as doc → IDE → demo. A page
that is ❌, ⚠️ or N/A is probed and logged in `FINDINGS.md`; it gets no clip. A
registered page with no `assignment.json` entry is filmed with a warning.
Nothing is ever drawn onto a page to explain an error.

The reply is always awaited. A page that neither answers nor errors is an
unexplained failure and is treated as one.

## Reading the summary

```
   ✅ [PASS]  (24.1s) Frontend Tools -> NTG-react-12-FrontendTools.webm
   ⚠️  [PASS*] (31.7s) Slots -> NTG-react-03-Slots.webm
        · Doc page (…/custom-look-and-feel/slots): Timeout 25000ms exceeded
   ❌ [FAIL]  (19.4s) MCP Apps -> NTG-react-16-McpApps.webm
        · Demo step failed: Agent never produced a response within 30s
```

- **PASS** — every step completed.
- **PASS\*** — recorded, with a note. Either the external doc page misbehaved
  (intro footage degraded, feature not implicated), or the page's handler
  reported something the doc promises that it did not see (`ctx.warn`), or the
  browser console logged errors during the demo step.
- **FAIL** — the demo route 404'd, never rendered a chat surface, the agent never
  answered, the IDE view could not be built, or the handler reported that the
  feature under test did not work (`ctx.fail`). The clip is still saved, but it
  is not delivered. The process exits 1, so a script can act on it.

Every run also writes `videos/RECORD_RESULTS.json` — one entry per page with
the verdict, duration, warnings and distinct console errors — so what *this
run* recorded can be read back, rather than guessed from every `.webm` that
happens to be in the folder.

---

## When a take fails

A failed take is not delivered, and nothing is added to the clip. The engine
writes `videos/logs/<page-id>.error.log`: the diagnosed verdict, the browser
console errors, and this page's slice of the server logs (from where they stood
when the take began), so an agent can diagnose from the log without re-running
anything. `core/failure-evidence.ts` holds the logic. Passing takes write no
log.

## Layout

The split between what you edit and what you don't is the point of this folder.

```
autorecorder/
├── (ADAPT.md, PORT-CLI.md live in ../.qa/recorder/)
├── cli.ts                      ← entrypoint, arg parsing, summary
│
├── config/                     ← ★ THE ADAPTATION SURFACE
│   ├── project.config.ts         framework slug, doc root, URLs, start commands
│   ├── pages.config.ts           one entry per doc page (+ pages-a/b/c.ts)
│   ├── selectors.config.ts       how to find the chat surface
│   └── cli.config.ts             CLI flows (none filmed for this framework)
│
├── actions/                    ← ★ what to DO on each page
│   ├── index.ts                  page id → handler registry
│   └── *.actions.ts              per-page interaction scripts
│
├── core/                       ← ✖ DO NOT EDIT — generated, guarded by CORE_MANIFEST.json
│   ├── engine.ts                 browser lifecycle, the 3-step sequence, pass/fail
│   ├── actions.ts                sendPrompt, response detection, standard action
│   ├── doctor.ts                 the adaptation contract, as a command
│   ├── diagnostics.ts            pre-flight health check
│   ├── failure-evidence.ts       a failed take's videos/logs/<page-id>.error.log
│   ├── page-ready.ts             wait until the app can actually be driven
│   ├── working.ts                only ✅ pages (assignment.json) are filmed
│   ├── timeouts.ts               every fixed wait, with project/page overrides
│   ├── ide/generator.ts          VS Code simulator, Shiki-highlighted from disk
│   └── overlays/                 Windows 11 taskbar, virtual cursor, human pacing
│
├── assets/                     ← fixed inputs (the Voice page's fake-mic wav)
├── manifest.ts                 ← `npm run manifest`
├── cli-capture.ts, cli-render.ts ← CLI pipeline (`npm run capture`, `npm run render`)
├── scripts/core-manifest.mjs   ← core/ drift check (`npm run core:check`)
├── test/                       ← unit tests for the pure modules (`npm test`)
│
└── videos/                     ← output, plus RECORD_RESULTS.json per run
```

Every framework-specific value lives in `config/`. If something in `core/` needs
to change for a port, that is a bug in this folder — see ADAPT.md.

`npm run check` runs the type check, the tests and the core check together.

---

## What a recording actually does

1. **Doc page** — opens the real documentation URL, waits for hydration, then
   scrolls at reading pace and rests the cursor on a code block. Clicks VS Code
   on the simulated taskbar.
2. **IDE** — renders the project's own source, read from disk and highlighted
   with Shiki, with the page's line range selected. Multi-tab pages switch tabs.
   Clicks Chrome on the taskbar.
3. **Demo** — opens the demo route, waits for it to be genuinely ready, types the
   prompt, waits for the reply to finish streaming, and pauses for reading.

Every pace in a take comes from `core/overlays/human.ts`, seeded from the page
id: two clips do not type, pause and scroll in the same rhythm, but the same
page records the same way each run. `AUTORECORD_PACE` scales only the pauses
(`0.85` for a brisker take).

A dev server serves markup before it serves behaviour: API routes compile on
their *first request*. `core/page-ready.ts` waits for the document to finish, the
DOM to settle, the input to be enabled and `runtimeWarmPath` (`/api/copilotkit`)
to be built before anything is typed.

---

## CLI

The quickstart's starter path (`npx copilotkit@latest init`)
is not filmed as a terminal flow here: `config/cli.config.ts` defines no
flows, and the quickstart clip films the app built from the page. The CLI
pipeline (`npm run capture`, `npm run render`, `npm run cli:videos`) stays
available; [PORT-CLI.md](../.qa/recorder/PORT-CLI.md) explains how to configure it.

---

## Troubleshooting

**`Aborting before launching a browser`** — a service is down. The message names
which one and the command to start it. `--force` overrides.

**A page fails with "Agent never produced a response"** — either the demo is
genuinely broken, or `selectors.config.ts → assistantMessage` does not match this
app's messages. Run `npm run doctor:online` to tell the two apart.

**The IDE highlights the wrong lines** — the line range drifted. `npm run doctor`
names the file and where its markers actually are now.

**A page fails only on the first run after starting the servers** — the agent's
first model call after a cold start can be slow. Send one message by hand, or
record a single page, before running the full suite.

**A recording passes but the video is wrong** — the doctor cannot see cursor
placement or highlight correctness. Watch it.
