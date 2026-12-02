"use client";
// Doc: generative-ui/components/standard-catalog "Drop components" (appUI with standardUI.omit), verbatim.
// HARNESS: provider + chat ("default" agent, registered in harness/agents-b.ts -> quickstart agent).
import { CopilotKitProvider, CopilotChat } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { createGenerativeUI, standardUI } from "@copilotkit/react-core/v2/generative-ui";

export const appUI = createGenerativeUI({
  id: "acme/app@1",
  extends: [standardUI.omit(["Map", "Video", "HtmlView"])],
  components: {},
});

export default function Page() {
  return (
    <CopilotKitProvider runtimeUrl="/api/copilotkit-pages" /* CHANGED: harness runtime for the page agents (doc "/api/copilotkit"; see app/api/copilotkit-pages) */ generativeUI={{ ui: appUI }}>
      <div style={{ height: "100vh" }}><CopilotChat /></div>
    </CopilotKitProvider>
  );
}
