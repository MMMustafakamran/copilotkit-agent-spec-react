"use client"; // HARNESS
// ADDED: the doc shows no page, provider or Agent Spec agent (its agent.py is LangGraph Python). Mounted under the
// quickstart's <CopilotKit agent="my_agent"> (layout.tsx), the Agent Spec agent a reader of this section has.
import { CopilotChat } from "@copilotkit/react-core/v2";
import { GovernedActionApproval, GovernedActionTool } from "./governed";

export default function Page() {
  return (
    <>
      <GovernedActionApproval />
      <GovernedActionTool />
      <div style={{ height: "100vh" }}>
        <CopilotChat />
      </div>
    </>
  );
}
