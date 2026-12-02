# Doc: Quickstart, "Use an existing agent" > "Set up your Agent", main.py (verbatim).
# CHANGED: the doc puts this file in the cloned adapter (ag-ui/integrations/agent-spec/python/ag_ui_agentspec/main.py)
# and starts it with `uv run main.py` on port 8000. The harness installs the published package
# (ag-ui-agent-spec, backend/pyproject.toml) and backend/main.py mounts this `app` at /quickstart on :8590.
#file path: ag-ui/integrations/agent-spec/python/ag_ui_agentspec/main.py
import os
from pyagentspec.agent import Agent
from pyagentspec.llms import OpenAiCompatibleConfig
from pyagentspec.serialization import AgentSpecSerializer
from fastapi import FastAPI
from ag_ui_agentspec.agent import AgentSpecAgent
from ag_ui_agentspec.endpoint import add_agentspec_fastapi_endpoint
import uvicorn

agentspec_agent = Agent(
    name="AgentSpecAgent",
    description="A starter Agent that can call tools.",
    system_prompt="You are a helpful assistant, named Specky, that speaks a lot.",
    llm_config=OpenAiCompatibleConfig(
        name="my-llm",
        model_id=os.getenv("OPENAI_MODEL", "gpt-6-luna"),
        url=os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1"),
    ),
)

agent_spec_config = AgentSpecSerializer().to_json(agentspec_agent)


#OR you can specify your own agent_spec_config like below
#agent_spec_config = <loaded json/yaml string of your Agent Spec agent>

runtime = "langgraph"  # or "wayflow"

app = FastAPI()
agent = AgentSpecAgent(agent_spec_config=agent_spec_config, runtime=runtime)
add_agentspec_fastapi_endpoint(app, agentspec_agent=agent, path="/")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8590, reload=True)  # CHANGED: doc port 8000 -> 8590 (never 8000)
