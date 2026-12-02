# ADDED: the LangGraph and WayFlow pages read `agent.json` ("Your Agent Spec config, as a JSON or YAML
# string") but never give one. This writes the quickstart's agent (main.py: same name, prompt and LLM
# config) as agent.json with pyagentspec's AgentSpecSerializer.
# Run before the servers: start-all.sh does `uv run python make_agent_json.py`.
import os
from pathlib import Path

from pyagentspec.agent import Agent
from pyagentspec.llms import OpenAiCompatibleConfig
from pyagentspec.serialization import AgentSpecSerializer

agent = Agent(
    name="AgentSpecAgent",
    description="A starter Agent that can call tools.",
    system_prompt="You are a helpful assistant, named Specky, that speaks a lot.",
    llm_config=OpenAiCompatibleConfig(
        name="my-llm",
        model_id=os.getenv("OPENAI_MODEL", "gpt-6-luna"),
        url=os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1"),
    ),
)
Path("agent.json").write_text(AgentSpecSerializer().to_json(agent))
print("agent.json written")
