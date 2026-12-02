import {
  CopilotKitIntelligence,
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client";

const runtime = new CopilotRuntime({
  agents: {
    my_agent: new HttpAgent({ url: "http://localhost:8590/quickstart/" }), // CHANGED: doc http://localhost:8000/ (never 8000); the agent server mounts main.py at /quickstart
    // CHANGED: the two other names pages on this runtime use (Threads Drawer: "default"; Multimodal: "my-agent").
    // Every other page agent is on app/api/copilotkit-pages: 20+ agents on this Intelligence runtime made the
    // chat time out joining its realtime channel (harness load: 3/3 sends failed; 3/3 replied without them).
    default: new HttpAgent({ url: "http://localhost:8590/quickstart/" }),
    "my-agent": new HttpAgent({ url: "http://localhost:8590/quickstart/" }),
  },
  intelligence: new CopilotKitIntelligence({
    apiKey: process.env.CPK_INTELLIGENCE_API_KEY!,
  }),
  // Demo only: the browser sends no x-user-id header, so all visitors share
  // one "anonymous" history. Before you deploy, return the verified session user.
  identifyUser: (request) => ({
    id: request.headers.get("x-user-id") ?? "anonymous",
    name: request.headers.get("x-user-name") ?? "Anonymous",
  }),
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit",
});

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;
