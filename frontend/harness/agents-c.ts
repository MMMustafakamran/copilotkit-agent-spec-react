// CHANGED: agent names the guide pages use but no doc step registers. Group file, owned by one builder.
// Group C (shared state, HITL, WebMCP, LangGraph / WayFlow runtime pages, sub-agents). HITL Overview has its own
// ClientTool agent (backend/page_hitl/agent.py, /hitl); the LangGraph and WayFlow pages have their own backend/app.py
// (/langgraph, /wayflow). The other pages give no Agent Spec agent, so their names point at the quickstart's agent.
import { HttpAgent } from "@ag-ui/client";

const QUICKSTART = "http://localhost:8590/quickstart/"; // CHANGED: agent server (never 8000)
const at = (url: string) => new HttpAgent({ url });

export const harnessAgents: Record<string, HttpAgent> = {
  "shared-state-read-write": at(QUICKSTART), // CHANGED: shared-state
  "shared-state-streaming": at(QUICKSTART), // CHANGED: shared-state/streaming
  "readonly-state-agent-context": at(QUICKSTART), // CHANGED: shared-state/agent-readonly
  "hitl-in-chat": at("http://localhost:8590/hitl/"), // CHANGED: the HITL Overview page's ClientTool agent
  agentspec_langgraph: at("http://localhost:8590/langgraph/"), // CHANGED: langgraph page, backend/page_langgraph/app.py
  agentspec_wayflow: at("http://localhost:8590/wayflow/"), // CHANGED: wayflow page, backend/page_wayflow/app.py
  subagents: at(QUICKSTART), // CHANGED: multi-agent/subagents
};
