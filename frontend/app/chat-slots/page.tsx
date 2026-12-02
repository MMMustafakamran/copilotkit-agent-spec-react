// ADDED: route file. The page's own demo code (welcome screen, assistant message, disclaimer slots) is missing
// ("Not available for agent-spec yet"); this route renders the page's first complete snippet, "Tailwind Classes".
// The chat runs under the app's CopilotKit provider (app/providers.tsx, the quickstart's agent).
import { Chat } from "./chat";

export default function Page() {
  return (
    <div style={{ height: "100vh" }}>
      <Chat />
    </div>
  );
}
