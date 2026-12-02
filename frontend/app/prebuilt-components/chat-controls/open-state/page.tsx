"use client"; // ADDED: Next.js route file; the snippet has no directive and uses useState
// Doc: https://docs.copilotkit.ai/agent-spec/prebuilt-components/chat-controls ("Control the open state from your own UI"), verbatim
import { useState } from "react";
import { CopilotSidebar } from "@copilotkit/react-core/v2";

function Layout() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <>
      <nav>
        <button onClick={() => setChatOpen(true)}>Ask the assistant</button>
      </nav>

      <CopilotSidebar open={chatOpen} onOpenChange={setChatOpen} />
    </>
  );
}

export default Layout; // ADDED: route export
