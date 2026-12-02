"use client"; // ADDED: route file
// ADDED: the page shows AgentTrigger but not where to mount it, nor an agent. Provider + a chat (to see the
// messages the button sends) on the quickstart's Agent Spec agent (backend/page_quickstart/main.py).
import { CopilotKit, CopilotChat } from "@copilotkit/react-core/v2";
import { AgentTrigger } from "./AgentTrigger";

export default function Page() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit-pages" /* CHANGED: harness runtime for the page agents (doc "/api/copilotkit"; see app/api/copilotkit-pages) */ agent="programmatic_control">
      <div style={{ padding: 12 }}>
        <AgentTrigger agentId="programmatic_control" />
      </div>
      <div style={{ height: "85vh" }}>
        <CopilotChat agentId="programmatic_control" />
      </div>
    </CopilotKit>
  );
}
