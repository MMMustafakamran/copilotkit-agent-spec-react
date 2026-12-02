"use client";
// The page's step 2 gives no UI code: it points at the quickstart's UI. This is the quickstart's app/page.tsx (verbatim),
// with a provider so the chat talks to this page's backend/app.py instead of the quickstart agent.
import { CopilotKit, CopilotSidebar } from "@copilotkit/react-core/v2";

// CHANGED: provider on agent "agentspec_langgraph" (frontend/harness/agents-c.ts -> backend/page_langgraph/app.py on :8590/langgraph/)
export default function Page() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit-pages" /* CHANGED: harness runtime for the page agents (doc "/api/copilotkit"; see app/api/copilotkit-pages) */ agent="agentspec_langgraph">
    <main>
      <h1>Your App</h1>
      <CopilotSidebar />
    </main>
    </CopilotKit>
  );
 }
