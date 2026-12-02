"use client"; // ADDED: Next.js route file; the snippet has no directive
// Doc: https://docs.copilotkit.ai/agent-spec/prebuilt-components/chat-controls ("Programmatically open or close the chat"), verbatim
import { useCopilotChatConfiguration } from "@copilotkit/react-core/v2";
import { CopilotSidebar } from "@copilotkit/react-core/v2"; // ADDED: for the doc's <CopilotSidebar defaultOpen={false} /> line

function OpenChatButton() {
  const config = useCopilotChatConfiguration();

  // setModalOpen is only present when a provider in the tree owns modal state
  // (the prebuilt CopilotPopup / CopilotSidebar create it for you).
  if (!config?.setModalOpen) return null;

  return (
    <button onClick={() => config.setModalOpen(true)}>
      Ask the assistant
    </button>
  );
}

// ADDED: the page's toggle snippet is bare JSX; wrapped in a component that reads `config` the same way.
function ToggleChatButton() {
  const config = useCopilotChatConfiguration();
  if (!config?.setModalOpen) return <p data-testid="no-config">useCopilotChatConfiguration() has no setModalOpen here</p>;
  return (
<button onClick={() => config.setModalOpen(!config.isModalOpen)}>
  {config.isModalOpen ? "Close chat" : "Open chat"}
</button>
  );
}

export default function Page() {
  // ADDED: the page doesn't say where OpenChatButton goes; placed beside the sidebar, as a page would.
  return (
    <main style={{ padding: 24 }}>
      <OpenChatButton />
      <ToggleChatButton />
      <CopilotSidebar defaultOpen={false} />
    </main>
  );
}
