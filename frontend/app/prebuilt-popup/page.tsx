"use client"; // ADDED: Next.js route file; the page's snippets carry no directive
// ADDED: not on the Agent Spec page (its page.tsx snippet is missing, "Not available for agent-spec yet"); the provider block below is from the Built-in Agent page the banner links to.
import { CopilotKit, CopilotPopup } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { MainContent } from "./main-content"; // ADDED: "<MainContent /> and <Suggestions /> are demo components"
import { Suggestions } from "./suggestions-mount"; // ADDED: same

export default function PrebuiltPopupDemo() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit-pages" /* CHANGED: harness runtime for the page agents (doc "/api/copilotkit"; see app/api/copilotkit-pages) */ agent="prebuilt-popup">
      <MainContent />
      <CopilotPopup
        agentId="prebuilt-popup"
        defaultOpen={true}
        labels={{
          chatInputPlaceholder: "Ask the popup anything...",
        }}
      />
      <Suggestions />
    </CopilotKit>
  );
}
