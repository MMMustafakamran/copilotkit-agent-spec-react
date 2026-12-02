"use client";
// HARNESS: the page wrapper (provider, chat, agent name gen-ui-tool-based registered in harness/agents-b.ts -> quickstart agent).

import React from "react";
import {
  CopilotChat,
  CopilotKit,
  useComponent,
} from "@copilotkit/react-core/v2";
import { z } from "zod";
import { BarChart, barChartPropsSchema } from "./bar-chart";

function Chat() {
  // ADDED: not on the Agent Spec page ("Pass the schema and your component to useComponent:" is followed by no code); from the Built-in Agent page the banner links to.
  useComponent({
    name: "render_bar_chart",
    description: "Display a bar chart with labeled numeric values.",
    parameters: barChartPropsSchema,
    render: BarChart,
  });

  return (
    <div className="flex justify-center items-center h-screen w-full">
      <div className="h-full w-full max-w-4xl">
        <CopilotChat
          agentId="gen-ui-tool-based"
          className="h-full rounded-2xl"
        />
      </div>
    </div>
  );
}

export default function ControlledGenUiDemo() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit-pages" /* CHANGED: harness runtime for the page agents (doc "/api/copilotkit"; see app/api/copilotkit-pages) */ agent="gen-ui-tool-based">
      <Chat />
    </CopilotKit>
  );
}
