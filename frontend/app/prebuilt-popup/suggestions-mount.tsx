"use client";
// ADDED: demo component ("<MainContent /> and <Suggestions /> are demo components. Replace them with your own content.")

import { usePrebuiltPopupSuggestions } from "./suggestions";

export function Suggestions() {
  usePrebuiltPopupSuggestions();
  return null;
}
