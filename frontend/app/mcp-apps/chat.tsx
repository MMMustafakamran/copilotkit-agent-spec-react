"use client";
// Doc: generative-ui/mcp-apps "In your app, render <CopilotChat /> in its place." HARNESS: agentId of this route's runtime.

import { CopilotChat } from "@copilotkit/react-core/v2";

export function Chat() {
  return <CopilotChat agentId="mcp-apps" className="h-full rounded-2xl" />;
}
