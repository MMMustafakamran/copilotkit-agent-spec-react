"use client";
// HARNESS: "The demo's Chat component renders <CopilotChat agentId="open-gen-ui" />" (suggestion pills left out).

import { CopilotChat } from "@copilotkit/react-core/v2";

export function Chat() {
  return <CopilotChat agentId="open-gen-ui" className="flex-1 rounded-2xl" />;
}
