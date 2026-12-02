"use client";
// Doc: generative-ui/json-render step 3 (chat.tsx), the messageView slot verbatim.
// HARNESS: agentId (the page names none; byoc_json_render runs on the quickstart Agent Spec agent).

import { CopilotChat } from "@copilotkit/react-core/v2";
import type { CopilotChatAssistantMessage } from "@copilotkit/react-core/v2";
import { JsonRenderAssistantMessage } from "./json-render-renderer";

export const AGENT_ID = "byoc_json_render";

export function Chat() {
  return (
    <CopilotChat
      agentId={AGENT_ID}
      className="h-full rounded-2xl"
      messageView={{
        assistantMessage:
          JsonRenderAssistantMessage as unknown as typeof CopilotChatAssistantMessage,
      }}
    />
  );
}
