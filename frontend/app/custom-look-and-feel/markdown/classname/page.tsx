"use client"; // ADDED: Next.js route file
// Doc: https://docs.copilotkit.ai/agent-spec/custom-look-and-feel/markdown ("Restyle the whole markdown block"), verbatim
import { CopilotChat } from "@copilotkit/react-core/v2";

export default function Page() { // ADDED: route wrapper
  return (
    <CopilotChat
      messageView={{
        assistantMessage: { markdownRenderer: "text-sm leading-7" },
      }}
    />
  );
}
