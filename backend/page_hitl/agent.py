# Doc: HITL Overview, step "Declare the tool in your agent", agent.py (the ClientTool snippet is verbatim).
from pyagentspec.property import Property
from pyagentspec.tools import ClientTool

offer_options_tool = ClientTool(
    name="offerOptions",
    description="Give the user a choice between two options and have them select one.",
    inputs=[
        Property(title="option_1", json_schema={"title": "option_1", "type": "string"}),
        Property(title="option_2", json_schema={"title": "option_2", "type": "string"}),
    ],
)

# ADDED: the page says "Add offer_options_tool to the tools list of your Agent" but shows no Agent,
# LLM config or server. Built like the quickstart's main.py (same LLM config, same endpoint helper).
import os  # ADDED: see above
from pyagentspec.agent import Agent  # ADDED: see above
from pyagentspec.llms import OpenAiCompatibleConfig  # ADDED: see above
from pyagentspec.serialization import AgentSpecSerializer  # ADDED: see above
from fastapi import FastAPI  # ADDED: see above
from ag_ui_agentspec.agent import AgentSpecAgent  # ADDED: see above
from ag_ui_agentspec.endpoint import add_agentspec_fastapi_endpoint  # ADDED: see above

agent = Agent(  # ADDED: see above
    name="AgentSpecAgent",
    system_prompt="You are a helpful assistant, named Specky, that speaks a lot.",
    llm_config=OpenAiCompatibleConfig(name="my-llm", model_id=os.getenv("OPENAI_MODEL", "gpt-6-luna"), url=os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")),
    tools=[offer_options_tool],
)
app = FastAPI()  # ADDED: see above
add_agentspec_fastapi_endpoint(  # ADDED: see above
    app,
    agentspec_agent=AgentSpecAgent(agent_spec_config=AgentSpecSerializer().to_json(agent), runtime="langgraph"),
    path="/",
)
