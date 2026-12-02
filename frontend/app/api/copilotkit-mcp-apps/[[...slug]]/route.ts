// ADDED: not on the Agent Spec page ("Add your MCP server to mcpApps.servers on CopilotRuntime:" is followed by no code, "Not available for agent-spec yet"); from the Built-in Agent page the banner links to.
// HARNESS: the imports and handler; both agents are the quickstart's Agent Spec agent (:8590/quickstart/) in place of
// the showcase's createMcpAppsAgent() / createBuiltInAgent() (BuiltInAgent factories, not Agent Spec).
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
  InMemoryAgentRunner,
} from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client";

const createMcpAppsAgent = () => new HttpAgent({ url: "http://localhost:8590/quickstart/" }); // HARNESS
const createBuiltInAgent = () => new HttpAgent({ url: "http://localhost:8590/quickstart/" }); // HARNESS

// Dedicated runtime for the MCP Apps demo.
//
// `mcpApps.servers` auto-applies the MCP Apps middleware to every registered
// agent: the middleware exposes the remote MCP server's tools to the agent at
// request time and emits the activity events that CopilotKit's built-in
// `MCPAppsActivityRenderer` renders inline as a sandboxed iframe.
const runtime = new CopilotRuntime({
  agents: {
    "mcp-apps": createMcpAppsAgent(),
    // headless-complete shares this runtime because its cell also exercises
    // MCP Apps rendering (via a hand-rolled useRenderActivityMessage in
    // use-rendered-messages.tsx). Mirrors the LGP reference route.
    "headless-complete": createBuiltInAgent(),
  },
  runner: new InMemoryAgentRunner(),
  mcpApps: {
    servers: [
      {
        type: "http",
        url: process.env.MCP_SERVER_URL || "https://mcp.excalidraw.com",
        // Always pin a stable serverId — without it CopilotKit hashes the URL
        // and a URL change silently breaks restoration of persisted MCP apps.
        serverId: "excalidraw",
      },
    ],
  },
});

const handler = createCopilotRuntimeHandler({ // HARNESS
  runtime,
  basePath: "/api/copilotkit-mcp-apps",
  mode: "single-route",
});

export const POST = handler;
