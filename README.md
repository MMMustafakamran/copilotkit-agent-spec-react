# Agent Spec + React: CopilotKit docs QA harness

QA harness for https://docs.copilotkit.ai/agent-spec. Every reachable doc page has a route in a real Next.js app with the doc's snippets pasted **verbatim**; every page that works as documented gets a clip of a reader following it. Defects are listed in [FINDINGS.md](FINDINGS.md). Harness-only lines are marked `ADDED:` (code the page never gives) or `CHANGED:` / `HARNESS` (wiring: ports, agent names, URLs).

## Layout

```
backend/        Agent Spec agents over AG-UI (ag-ui-agent-spec, FastAPI), one process on 8590, one path per page agent
frontend/       Next.js app (3390), one route per doc page; Copilot Runtime at /api/copilotkit*
autorecorder/   clip recorder: doc -> IDE -> demo, one clip per working page (config/pages*.ts, actions/)
doc-snapshot/   docs snapshot used by the drift check
assignment.json per-page status, findings and clip
start-all.sh    starts every server on the harness ports (never 3000 / 8000)
```

## Run

1. Keys: `backend/.env` (`OPENAI_API_KEY`), `frontend/.env` (`CPK_INTELLIGENCE_API_KEY`), `frontend/.env.local` (see `.env.example`).
2. `cd backend && uv sync`, `cd frontend && npm install`, `cd autorecorder && npm install`, then `bash start-all.sh`.
3. Open http://localhost:3390 (quickstart) or http://localhost:3390/<route>.
4. Film a ✅ page: `cd autorecorder && npm run record -- --pages=<id>`.
