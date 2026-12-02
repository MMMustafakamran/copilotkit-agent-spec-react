// ADDED: not on the Agent Spec page ("Set openGenerativeUI on your CopilotRuntime. List the agents that can generate UI:" is followed by no code, "Not available for agent-spec yet"); from the Built-in Agent page the banner links to.
// HARNESS: the imports and handler; createOguiAgent() returns the quickstart's Agent Spec agent (:8590/quickstart/)
// in place of the showcase's BuiltInAgent factory.
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
  InMemoryAgentRunner,
} from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client";

const createOguiAgent = () => new HttpAgent({ url: "http://localhost:8590/quickstart/" }); // HARNESS

const runtime = new CopilotRuntime({
  agents: {
    "open-gen-ui": createOguiAgent(),
    "open-gen-ui-advanced": createOguiAgent(),
  },
  runner: new InMemoryAgentRunner(),
  openGenerativeUI: {
    agents: ["open-gen-ui", "open-gen-ui-advanced"],
  },
});

const handler = createCopilotRuntimeHandler({ // HARNESS
  runtime,
  basePath: "/api/copilotkit-ogui",
  mode: "single-route",
});

export const POST = handler;
