// HARNESS: runtime for the Tool Call Rendering route. The page's app/page.tsx uses agent="default" ("Use the agent
// name you registered on CopilotRuntime"); "default" on /api/copilotkit is the quickstart agent for the Components
// pages, so this page gets its own runtime where "default" is the page's own agent.py (backend/page_tool_rendering).
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client";

const runtime = new CopilotRuntime({
  agents: {
    default: new HttpAgent({ url: "http://localhost:8590/tool-rendering/langgraph/path_to_my_agent" }), // CHANGED: the page's agent.py (doc path /langgraph/path_to_my_agent on port 8000), mounted at /tool-rendering on :8590
  },
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-tool-rendering",
});

export const GET = handler;
export const POST = handler;
