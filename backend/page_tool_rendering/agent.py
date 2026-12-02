# Doc: Tool Call Rendering, "Give your Agent Spec agent a tool to call", agent.py (verbatim).
# CHANGED: backend/main.py mounts this `app` at /tool-rendering on :8590 (the doc's port 8000 is never used);
# model_id stays the doc's own value.
# Create the agent
from pyagentspec.agent import Agent
from pyagentspec.llms import OpenAiCompatibleConfig
from pyagentspec.property import StringProperty
from pyagentspec.tools import ServerTool
from pyagentspec.serialization import AgentSpecSerializer

llm = OpenAiCompatibleConfig(
    name="my_llm",
    model_id="gpt-6-luna",
    url="https://api.openai.com/v1",
)
weather_tool = ServerTool( # ServerTool are backend tools in Agent Spec
    name="get_weather",
    description="Get the weather for a given location.",
    inputs=[StringProperty(title="location", description="The location to get the weather forecast. Must be a city/town name.")],
    outputs=[StringProperty(title="weather_result")],
)
agent = Agent(
    name="my_agent",
    llm_config=llm,
    system_prompt="Based on the weather forecast result and the user input, write a response to the user",
    tools=[weather_tool],
    human_in_the_loop=True,
)
agentspec_json_config = AgentSpecSerializer().to_json(agent)

async def get_weather(location: str = "Everywhere ever") -> str:
    """Get the weather for a given location. Ensure location is fully spelled out."""
    return f"The weather in {location} is sunny."

# Start the server
import uvicorn
from fastapi import APIRouter, FastAPI
from ag_ui_agentspec.agent import AgentSpecAgent
from ag_ui_agentspec.endpoint import add_agentspec_fastapi_endpoint


runtime = "langgraph" # you can also choose "wayflow"
router = APIRouter()
add_agentspec_fastapi_endpoint(
    app=router,
    agentspec_agent=AgentSpecAgent(
        agentspec_json_config,
        runtime=runtime,
        tool_registry={"get_weather": get_weather},
    ),
    path=f"/{runtime}/path_to_my_agent",
)
app = FastAPI(title="Agent-Spec x AG-UI Examples - Backend Tool")
app.include_router(router)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8590)  # CHANGED: doc port 8000 -> 8590
