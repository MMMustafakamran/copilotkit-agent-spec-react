"use client";
// ADDED: not on any doc page. The page only says "useAgenticChatSuggestions is a demo hook that wraps
// useConfigureSuggestions to add starter suggestions"; this is the showcase's hook.

import { useConfigureSuggestions } from "@copilotkit/react-core/v2";

export function useAgenticChatSuggestions() {
  useConfigureSuggestions({
    suggestions: [
      { title: "Write a sonnet", message: "Write a short sonnet about AI." },
      {
        title: "Tell me a joke",
        message: "Tell me a one-line joke.",
      },
      {
        title: "Is 17 prime?",
        message: "Walk me through whether 17 is prime.",
      },
    ],
    available: "always",
  });
}
