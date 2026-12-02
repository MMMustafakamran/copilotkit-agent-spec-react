// ADDED: not on the Agent Spec page (its route.ts snippet is missing, "Not available for agent-spec yet"). From the
// Built-in Agent page the banner links to (verbatim copy: route.builtin-agent.ts.txt next to this file), with its
// Built-in Agent swapped for the quickstart's Agent Spec agent, as a reader of this section would.
import type { NextRequest } from "next/server";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
  InMemoryAgentRunner,
} from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client"; // CHANGED: doc imports createBuiltInAgent from "@/lib/factory/tanstack-factory"
import { createTranscriptionService } from "@/lib/transcription-service";
// CHANGED: doc also imports withForwardedHeaders from "@/lib/header-forwarding", a showcase helper the page says to
// replace ("Imports from local paths that start with @/ are demo helpers"); the handlers below call getHandler() directly.

let cachedHandler: ((req: Request) => Promise<Response>) | null = null;
function getHandler(): (req: Request) => Promise<Response> {
  if (cachedHandler) return cachedHandler;

  const runtime = new CopilotRuntime({
    agents: { "voice-demo": new HttpAgent({ url: "http://localhost:8590/quickstart/" }) }, // CHANGED: doc createBuiltInAgent(); the quickstart's Agent Spec agent
    runner: new InMemoryAgentRunner(),
    transcriptionService: createTranscriptionService(),
  });

  cachedHandler = createCopilotRuntimeHandler({
    runtime,
    basePath: "/api/copilotkit-voice",
  });
  return cachedHandler;
}

export const POST = (req: NextRequest) => getHandler()(req); // CHANGED: no withForwardedHeaders (see above)
export const GET = (req: NextRequest) => getHandler()(req); // CHANGED: same
export const PUT = (req: NextRequest) => getHandler()(req); // CHANGED: same
export const DELETE = (req: NextRequest) => getHandler()(req); // CHANGED: same
