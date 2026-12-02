// HARNESS: runtime for the Hashbrown route. The page gives no Agent Spec agent ("Tell the agent to answer with
// one { "ui": [...] } object, as shown in Backend" - Backend shows only an example message), so the agent is the
// quickstart's Agent Spec agent (:8590/quickstart/), unchanged.
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client";

const runtime = new CopilotRuntime({
  agents: {
    "declarative-hashbrown-demo": new HttpAgent({ url: "http://localhost:8590/quickstart/" }), // CHANGED: Agent Spec quickstart agent
  },
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-declarative-hashbrown",
  mode: "single-route",
});

export const POST = handler;
