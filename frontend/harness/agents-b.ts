// CHANGED: agent names the guide pages use but no doc step registers. Group file, owned by one builder.
// Group B (generative UI). None of these pages gives an Agent Spec agent of its own except Tool Call Rendering,
// which has its own runtime (app/api/copilotkit-tool-rendering). Every name here points at the quickstart's agent
// (backend/page_quickstart/main.py, /quickstart on :8590). Pages with their own runtime route register there.
import { HttpAgent } from "@ag-ui/client";

const QUICKSTART = "http://localhost:8590/quickstart/"; // CHANGED: agent server (never 8000)
const at = (url: string) => new HttpAgent({ url });

export const harnessAgents: Record<string, HttpAgent> = {
  default: at(QUICKSTART), // generative-ui/components and components/* (the provider names no agent)
  "gen-ui-tool-based": at(QUICKSTART), // generative-ui/tool-based
  "state-rendering": at(QUICKSTART), // generative-ui/state-rendering
};
