"use client";
// HARNESS: page wrapper. Step 1 "Wrap the chat in HashBrownDashboard" (no code on the page).
// Runtime /api/copilotkit-declarative-hashbrown: agent declarative-hashbrown-demo -> quickstart Agent Spec agent.

import { CopilotKit } from "@copilotkit/react-core/v2";
import { HashBrownDashboard } from "./hashbrown-renderer";
import { Chat } from "./chat";

export default function ByocHashbrownDemoPage() {
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit-declarative-hashbrown"
      agent="declarative-hashbrown-demo"
    >
      <HashBrownDashboard>
        <div className="flex h-screen flex-col p-6">
          <Chat />
        </div>
      </HashBrownDashboard>
    </CopilotKit>
  );
}
