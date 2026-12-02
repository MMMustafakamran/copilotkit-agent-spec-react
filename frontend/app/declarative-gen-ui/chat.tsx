"use client";
// HARNESS: "use your own chat in place of the demo's Chat component" - a plain CopilotChat.

import { CopilotChat } from "@copilotkit/react-core/v2";

export function Chat() {
  return (
    <CopilotChat agentId="declarative-gen-ui" className="h-full rounded-2xl" />
  );
}
