"use client"; // ADDED: App Router page using hooks needs a client boundary
// Doc: HITL Overview, step "Create a frontend human-in-the-loop tool", page.tsx (verbatim; ADDED/CHANGED lines marked)
import { useHumanInTheLoop } from "@copilotkit/react-core/v2"
import { z } from "zod"
import { CopilotKit, CopilotChat } from "@copilotkit/react-core/v2"; // ADDED: a chat to type in and its provider

export function Page() {
  // ...
  useHumanInTheLoop({
    name: "offerOptions",
    description: "Give the user a choice between two options and have them select one.",
    parameters: z.object({
      option_1: z.string().describe("The first option"),
      option_2: z.string().describe("The second option"),
    }),
    render: ({ args, respond }) => {
      if (!respond) return <></>;
      return (
        <div>
          <button onClick={() => respond(`${args.option_1} was selected`)}>{args.option_1}</button>
          <button onClick={() => respond(`${args.option_2} was selected`)}>{args.option_2}</button>
        </div>
      );
    },
  });
  // ...
  return <CopilotChat className="h-screen" />; // ADDED: the page's "// ..." leaves out where the user types
}

// CHANGED: the route's default export; the agent with the page's ClientTool is "hitl-in-chat" (backend/page_hitl/agent.py)
export default function HitlRoute() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit-pages" /* CHANGED: harness runtime for the page agents (doc "/api/copilotkit"; see app/api/copilotkit-pages) */ agent="hitl-in-chat">
      <Page />
    </CopilotKit>
  );
}
