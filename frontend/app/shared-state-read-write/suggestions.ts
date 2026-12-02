"use client";
// ADDED: not on the Agent Spec page (it prints only the setState/runAgent fragment, "Not available for agent-spec yet"); from the Built-in Agent page the banner links to.

import { useConfigureSuggestions } from "@copilotkit/react-core/v2";

export function useSharedStateReadWriteSuggestions() {
  useConfigureSuggestions({
    suggestions: [
      { title: "Greet me", message: "Say hi and introduce yourself." },
      {
        title: "Remember something",
        message:
          "Remember that I prefer morning meetings and that I don't eat dairy.",
      },
      {
        title: "Plan a weekend",
        message: "Suggest a weekend plan based on my interests.",
      },
    ],
    available: "always",
  });
}
