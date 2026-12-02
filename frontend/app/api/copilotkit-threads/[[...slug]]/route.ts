// Doc: https://docs.copilotkit.ai/agent-spec/headless-threads, step 1 "server.ts" (verbatim below the ADDED block).
// ADDED (begin): the snippet uses `agent` and `verifyAppSession` but never defines them, and
// shows no route/handler. Minimal stand-ins so the route can load at all:
import { createCopilotRuntimeHandler } from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client";
const agent = new HttpAgent({ url: "http://localhost:8590/quickstart/" }); // CHANGED: the quickstart's Agent Spec agent (the page gives none)
async function verifyAppSession(_request: Request) {
  return { user: { id: "qa-user", name: "QA User" } }; // ADDED: no auth in this harness
}
// ADDED (end)

import {
  CopilotKitIntelligence,
  CopilotRuntime,
} from "@copilotkit/runtime/v2";

const runtime = new CopilotRuntime({
  agents: {
    default: agent,
  },
  // Without `intelligence` the runtime runs in SSE mode and the thread
  // UI has nothing to list — chat still works, so this fails quietly.
  intelligence: new CopilotKitIntelligence({
    apiKey: process.env.CPK_INTELLIGENCE_API_KEY!,
  }),
  // Required alongside `intelligence`: threads are scoped per user, and
  // the runtime throws at startup without it. Resolve the real
  // signed-in user — see Thread & History Lifecycle.
  identifyUser: async (request) => {
    const session = await verifyAppSession(request);
    if (!session?.user) throw new Error("Unauthorized");
    return { id: session.user.id, name: session.user.name };
  },
  // Each new thread is named from its first user message.
  // For a short title from a model, pass { model: "openai/gpt-5-mini" }.
  // Set to false to disable:
  // generateThreadNames: false,

  // Optional: tune thread lock behavior
  // lockTtlSeconds: 20,              // Lock TTL (default 20s, max 3600s)
  // lockHeartbeatIntervalSeconds: 15, // Heartbeat interval (default 15s, max 3000s)
  // lockKeyPrefix: "my-app",          // Custom Redis key prefix for the lock
});

// ADDED: Next.js bindings (the doc shows none for server.ts).
const handler = createCopilotRuntimeHandler({ runtime, basePath: "/api/copilotkit-threads" });
export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;
