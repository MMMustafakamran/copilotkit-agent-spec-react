"use client";
// HARNESS: page wrapper (provider, chat, <pre> output). Agent name state-rendering registered in harness/agents-b.ts -> quickstart agent.
// The Agent Spec page's code lines are kept verbatim; the backend step ("write the value to a key in the agent state") gives no Agent Spec code.

import { useAgent, UseAgentUpdate } from "@copilotkit/react-core/v2";
import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";

export default function StateRenderingPage() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit-pages" /* CHANGED: harness runtime for the page agents (doc "/api/copilotkit"; see app/api/copilotkit-pages) */ agent="state-rendering">
      <div style={{ display: "flex", height: "100vh" }}>
        <DocumentPanel />
        <div style={{ flex: 1 }}>
          <CopilotChat agentId="state-rendering" />
        </div>
      </div>
    </CopilotKit>
  );
}

function DocumentPanel() {
  // ADDED: not on the Agent Spec page (step 3 "Subscribe to the agent state" prints no code); from the Built-in Agent page the banner links to.
  const { agent } = useAgent({
    agentId: "state-rendering",
    updates: [UseAgentUpdate.OnStateChanged, UseAgentUpdate.OnRunStatusChanged],
  });

  const document = (agent.state as { document?: string }).document ?? "";

  return (
    <section style={{ flex: 1, padding: 24, borderRight: "1px solid #ddd" }}>
      <h2>Document</h2>
      <pre style={{ whiteSpace: "pre-wrap" }}>{document || "(agent.state.document is empty)"}</pre>
    </section>
  );
}
