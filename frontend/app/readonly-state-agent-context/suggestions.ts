"use client";
// ADDED: not on the Agent Spec page (it prints no code, "Not available for agent-spec yet"); from the Built-in Agent page the banner links to.

import { useConfigureSuggestions } from "@copilotkit/react-core/v2";

export function useReadonlyStateAgentContextSuggestions() {
  useConfigureSuggestions({
    suggestions: [
      {
        title: "Who am I?",
        message: "What do you know about me from my context?",
      },
      {
        title: "Suggest next steps",
        message: "Based on my recent activity, what should I try next?",
      },
      {
        title: "Plan my morning",
        message:
          "What time is it in my timezone and what should I do for the next hour?",
      },
    ],
    available: "always",
  });
}
