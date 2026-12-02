// HARNESS: runtime for the A2UI / Dynamic Schema route. Agent Spec gives no A2UI agent, so the agent is the
// quickstart's Agent Spec agent (:8590/quickstart/, no tools). No `a2ui` block: the page says "The catalog
// auto-enables A2UI and injects the generate_a2ui tool, so the runtime needs no a2ui block".
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client";

const runtime = new CopilotRuntime({
  agents: {
    "declarative-gen-ui": new HttpAgent({ url: "http://localhost:8590/quickstart/" }), // CHANGED: Agent Spec quickstart agent
  },
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-declarative-gen-ui",
  mode: "single-route",
});

export const POST = handler;
