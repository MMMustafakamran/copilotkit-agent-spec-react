"use client"; // ADDED: Next.js route file
// ADDED: not on the Agent Spec page (its page.tsx snippets are missing, "Not available for agent-spec yet"); the tool registration
// down to the next ADDED line is verbatim from the Built-in Agent page the banner links to.
import React, { useState } from "react";
import {
  CopilotKit,
  CopilotSidebar,
  useFrontendTool,
} from "@copilotkit/react-core/v2";
import { z } from "zod";
import { Background, DEFAULT_BACKGROUND } from "./background";
import { useFrontendToolsSuggestions } from "./suggestions";

function Chat() {
  const [background, setBackground] = useState<string>(DEFAULT_BACKGROUND);

  useFrontendTool({
    name: "change_background",
    description:
      "Change the page background. Accepts any valid CSS background value — colors, linear or radial gradients, etc.",
    parameters: z.object({
      background: z
        .string()
        .describe("The CSS background value. Prefer gradients."),
    }),
    handler: async ({ background }) => {
      setBackground(background);
      return { status: "success" };
    },
  });

  // ADDED: from here to the end no page shows anything (the Built-in Agent snippet stops after the tool); mounted as the showcase does.
  useFrontendToolsSuggestions();

  return (
    <Background background={background}>
      <CopilotSidebar agentId="frontend_tools" defaultOpen />
    </Background>
  );
}

export default function FrontendToolsDemo() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit-pages" /* CHANGED: harness runtime for the page agents (doc "/api/copilotkit"; see app/api/copilotkit-pages) */ agent="frontend_tools">
      <Chat />
    </CopilotKit>
  );
}
