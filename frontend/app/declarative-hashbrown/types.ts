// ADDED: not on the Agent Spec page (a demo component the UI kit uses); from the showcase demo the Built-in Agent page uses.
export const SALES_STAGES = [
  "prospect",
  "qualified",
  "proposal",
  "negotiation",
  "closed-won",
  "closed-lost",
] as const;

export type SalesStage = (typeof SALES_STAGES)[number];
