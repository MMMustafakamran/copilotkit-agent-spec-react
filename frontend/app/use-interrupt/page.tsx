"use client"; // ADDED: App Router page using hooks needs a client boundary
// Doc: useInterrupt, "Approve / Cancel example" (verbatim). The page shows no agent and no page around it;
// the app's provider (layout.tsx) runs the quickstart's agent "my_agent".
import { useInterrupt, CopilotChat } from "@copilotkit/react-core/v2"; // ADDED: the snippet shows no import

function ApprovalInterrupt() {
  useInterrupt({
    render: ({ interrupt, resolve, cancel }) => (
      <div className="p-3 border rounded">
        <p>{interrupt?.message ?? "Approve this action?"}</p>
        <div className="mt-2 flex gap-2">
          <button onClick={() => resolve({ approved: true })}>Approve</button>
          <button onClick={() => cancel()}>Cancel</button>
        </div>
      </div>
    ),
  });
  return null;
}

// ADDED: the page never says where ApprovalInterrupt is mounted; next to a chat to type in.
export default function UseInterruptPage() {
  return (
    <main className="h-screen">
      <ApprovalInterrupt />
      <CopilotChat className="h-full" />
    </main>
  );
}
