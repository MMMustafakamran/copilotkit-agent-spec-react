"use client";
// ADDED: demo component ("<MainContent /> and <Suggestions /> are demo components. Replace them with your own content.")

import { usePrebuiltSidebarSuggestions } from "./suggestions";

export function Suggestions() {
  usePrebuiltSidebarSuggestions();
  return null;
}
