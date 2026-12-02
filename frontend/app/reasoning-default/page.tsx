"use client";
// ADDED: not on the Agent Spec page (its zero-config sample is missing, "Not available for agent-spec yet. This sample comes from the showcase's reasoning-default demo"); from the Built-in Agent page the banner links to.

import { CopilotKit, CopilotChat } from "@copilotkit/react-core/v2";
import { useReasoningDefaultSuggestions } from "./suggestions";

const AGENT_ID = "reasoning-default";

export default function ReasoningDefaultDemo() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit-pages" /* CHANGED: harness runtime for the page agents (doc "/api/copilotkit"; see app/api/copilotkit-pages) */ agent={AGENT_ID}>
      <div className="flex justify-center items-center h-screen w-full">
        <div className="h-full w-full max-w-4xl">
          <Chat />
        </div>
      </div>
    </CopilotKit>
  );
}

function Chat() {
  useReasoningDefaultSuggestions();
  return <CopilotChat agentId={AGENT_ID} className="h-full rounded-2xl" />;
}
