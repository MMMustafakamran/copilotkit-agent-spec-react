#!/usr/bin/env bash
# HARNESS: starts the Agent Spec + React harness on its harness ports (QA-RULES §4: never 3000/8000).
#   8590 Agent Spec agents (backend/main.py: the quickstart's main.py, the LangGraph / WayFlow pages' backend/app.py
#        and the page agents, one path per page; doc command `uv run main.py` on port 8000)
#   3390 Next.js frontend; Copilot Runtime at /api/copilotkit
# Keys: backend/.env, frontend/.env and frontend/.env.local (names in .env.example).
cd "$(dirname "$0")"
mkdir -p logs
# ADDED: the LangGraph / WayFlow pages read agent.json but never give one (backend/make_agent_json.py writes it).
(cd backend && uv run python make_agent_json.py > ../logs/make-agent-json.log 2>&1)
(cd backend && uv run --env-file .env uvicorn main:app --host 0.0.0.0 --port 8590 > ../logs/backend-8590.log 2>&1) &
(cd frontend && npm run dev > ../logs/frontend-3390.log 2>&1) &
wait
