"use client"; // ADDED: Next.js route file; the page's snippets carry no directive
// ADDED: not on the Agent Spec page (its "Code example" section is empty, "Not available for agent-spec yet"); the provider + Chat() below are from the Built-in Agent page the banner links to.
import { CopilotKit, CopilotChat } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { useAgenticChatSuggestions } from "./suggestions";

export default function AgenticChatDemo() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit-pages" /* CHANGED: harness runtime for the page agents (doc "/api/copilotkit"; see app/api/copilotkit-pages) */ agent="agentic_chat">
      <Chat />
    </CopilotKit>
  );
}

function Chat() {
  useAgenticChatSuggestions();
  return <CopilotChat agentId="agentic_chat" />;
}
