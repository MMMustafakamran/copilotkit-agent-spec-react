"use client";

import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";
import { ToolRenderers } from "./tool-renderers";

export default function Page() {
  return (
    // Use the agent name you registered on CopilotRuntime
    // CHANGED: runtimeUrl (doc "/api/copilotkit"): this page's "default" agent has its own runtime
    <CopilotKit runtimeUrl="/api/copilotkit-tool-rendering" agent="default">
      <ToolRenderers />
      <CopilotChat agentId="default" />
    </CopilotKit>
  );
}
