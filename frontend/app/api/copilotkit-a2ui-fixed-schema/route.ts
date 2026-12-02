// Doc: generative-ui/a2ui/fixed-schema "Turn off tool injection on the runtime" (app/api/copilotkit/route.ts), verbatim.
// HARNESS: `agent`, the imports and the handler. The page says "Your agent owns the tool" (display_flight) but gives
// no Agent Spec agent for it, so `agent` is the quickstart's Agent Spec agent (:8590/quickstart/, no tools).
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client";

const agent = new HttpAgent({ url: "http://localhost:8590/quickstart/" }); // HARNESS

const runtime = new CopilotRuntime({
  agents: { "a2ui-fixed-schema": agent },
  a2ui: { injectA2UITool: false, agents: ["a2ui-fixed-schema"] },
});

const handler = createCopilotRuntimeHandler({ // HARNESS
  runtime,
  basePath: "/api/copilotkit-a2ui-fixed-schema",
  mode: "single-route",
});

export const POST = handler;
