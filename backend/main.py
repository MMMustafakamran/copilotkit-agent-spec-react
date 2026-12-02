# HARNESS: not from the docs. One process on :8590 that serves every page's Agent Spec agent, one path
# per page (frontend/harness/agents.ts registers the page agent names against these paths).
#   /quickstart/  Quickstart "Use an existing agent" main.py (the agent a reader of this section has running)
#   /langgraph/   LangGraph page's backend/app.py (runtime="langgraph", agent.json)
#   /wayflow/     WayFlow page's backend/app.py (runtime="wayflow", agent.json)
#   /tool-rendering/langgraph/path_to_my_agent   Tool Call Rendering page's agent.py
#   /hitl/        HITL Overview page's ClientTool agent
# Every other guide page shows no Agent Spec backend of its own; its agent name points at /quickstart/.
# Start (from backend/): uv run python make_agent_json.py && uv run --env-file .env uvicorn main:app --port 8590
import importlib.util
from pathlib import Path

from fastapi import FastAPI


def load(rel: str):
    spec = importlib.util.spec_from_file_location(rel.replace("/", "_").removesuffix(".py"), Path(__file__).parent / rel)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


app = FastAPI(title="HARNESS: Agent Spec page agents")
app.mount("/quickstart", load("page_quickstart/main.py").app)
app.mount("/langgraph", load("page_langgraph/app.py").app)
app.mount("/wayflow", load("page_wayflow/app.py").app)
app.mount("/tool-rendering", load("page_tool_rendering/agent.py").app)
app.mount("/hitl", load("page_hitl/agent.py").app)
