"use client";
// ADDED: not on the Agent Spec page (its "Drop <CopilotChat /> into the page" sample is empty, "Not available for agent-spec yet"); from the Built-in Agent page the banner links to.
// HARNESS: the imports and the function wrapper (the Built-in Agent page prints the body only).

import React from "react";
import { CopilotKit } from "@copilotkit/react-core/v2";

import { VISUALIZATION_DESIGN_SKILL } from "./design-skill";
import { Chat } from "./chat";

export default function OpenGenUiDemo() {
  // Minimal Open Generative UI frontend: the built-in activity renderer is
  // registered by CopilotKitProvider, so a plain <CopilotChat /> is enough —
  // no custom tool renderers, no activity-renderer registration.
  // We DO pass `openGenerativeUI.designSkill` to swap in visualisation-tuned
  // guidance in place of the default shadcn design skill.
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit-ogui"
      agent="open-gen-ui"
      openGenerativeUI={{ designSkill: VISUALIZATION_DESIGN_SKILL }}
    >
      <div className="flex justify-center items-center h-screen w-full">
        <div className="h-full w-full max-w-4xl flex flex-col p-3">
          <Chat />
        </div>
      </div>
    </CopilotKit>
  );
}
