// ADDED: not on the Agent Spec page (a demo component the registry imports); from the showcase demo the Built-in Agent page uses.
export interface JsonRenderSpec {
  root: string;
  elements: Record<
    string,
    { type: string; props: Record<string, unknown>; children?: string[] }
  >;
}
