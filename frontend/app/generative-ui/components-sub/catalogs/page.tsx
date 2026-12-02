"use client";
// HARNESS page. Provider line is the doc's ("Then give it to the provider"), plus a CopilotChat.
// HARNESS: the doc provider names no agent; "default" is registered in harness/agents-b.ts -> quickstart agent.
import { CopilotKitProvider, CopilotChat } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { shopUI } from "./catalog";

export default function Page() {
  return (
    <CopilotKitProvider runtimeUrl="/api/copilotkit-pages" /* CHANGED: harness runtime for the page agents (doc "/api/copilotkit"; see app/api/copilotkit-pages) */ generativeUI={{ ui: shopUI }}>
      <div style={{ height: "100vh" }}><CopilotChat /></div>
    </CopilotKitProvider>
  );
}
