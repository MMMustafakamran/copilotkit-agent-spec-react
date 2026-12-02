"use client"; // ADDED: Next.js route file; the snippet has no directive
// Doc: https://docs.copilotkit.ai/agent-spec/prebuilt-components/chat-controls ("Capture message feedback (thumbs up / down)"), verbatim
import { CopilotChat } from "@copilotkit/react-core/v2";

// ADDED: `analytics` is used by the snippet but never defined. Stub records calls on the page.
const analytics = {
  track: (event: string, props: Record<string, unknown>) => {
    console.log("analytics.track", event, props);
    const el = document.getElementById("feedback-log");
    if (el) el.textContent += `${event} ${JSON.stringify(props)}\n`;
  },
};

export default function Page() { // ADDED: route wrapper
  return (
    <main>
      <pre id="feedback-log" data-testid="feedback-log" style={{ padding: 8 }} />
<CopilotChat
  messageView={{
    assistantMessage: {
      onThumbsUp: (message) => {
        analytics.track("feedback", { messageId: message.id, value: "up" });
      },
      onThumbsDown: (message) => {
        analytics.track("feedback", { messageId: message.id, value: "down" });
      },
    },
  }}
/>
    </main>
  );
}
