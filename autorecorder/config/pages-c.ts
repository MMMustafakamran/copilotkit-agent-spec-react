/**
 * Group C pages (shared state, HITL, WebMCP, LangGraph / WayFlow runtimes, sub-agents) of docs.copilotkit.ai/agent-spec.
 * Agent names are registered in frontend/harness/agents-c.ts (agent server :8590). Pages with no Agent Spec agent
 * of their own run on the quickstart's agent (backend/page_quickstart/main.py, /quickstart).
 */
export const PAGES_C = [
  {
    id: 'shared-state', name: 'Shared State - read and write', videoName: 'SharedState',
    docPath: 'shared-state', route: 'shared-state-read-write',
    ideFile: 'frontend/app/shared-state-read-write/page.tsx', startLine: 40, endLine: 81,
    extraTabs: [{ filePath: 'backend/page_quickstart/main.py', startLine: 1, endLine: 38 }],
    prompt: 'Remember that I prefer morning meetings and that I don\'t eat dairy.',
    waitAfterPromptMs: 20000,
  },
  {
    id: 'rendering-in-app', name: 'Shared State - Render agent state in your app', videoName: 'RenderAgentState',
    docPath: 'shared-state/rendering-in-app', route: 'shared-state/rendering-in-app/harness', // harness copy with agent="my_agent"
    ideFile: 'frontend/components/Canvas.tsx', startLine: 20, endLine: 54,
    extraTabs: [
      { filePath: 'frontend/app/shared-state/rendering-in-app/page.tsx', startLine: 1, endLine: 17 },
      { filePath: 'frontend/app/shared-state/rendering-in-app/harness/page.tsx', startLine: 1, endLine: 16 },
      { filePath: 'backend/page_quickstart/main.py', startLine: 1, endLine: 38 },
    ],
    prompt: 'Add a task called "Write the launch post".',
  },
  {
    id: 'state-streaming', name: 'Shared State - State Streaming', videoName: 'StateStreaming',
    docPath: 'shared-state/streaming', route: 'shared-state-streaming',
    ideFile: 'frontend/app/shared-state-streaming/page.tsx', startLine: 18, endLine: 44,
    extraTabs: [{ filePath: 'backend/page_quickstart/main.py', startLine: 1, endLine: 38 }],
    prompt: 'Write a short poem about autumn leaves.',
    timeouts: { replyStartMs: 180000, replyStreamMs: 180000 },
  },
  {
    id: 'agent-readonly', name: 'Shared State - Agent Read-Only Context', videoName: 'AgentReadOnly',
    docPath: 'shared-state/agent-readonly', route: 'readonly-state-agent-context',
    ideFile: 'frontend/app/readonly-state-agent-context/page.tsx', startLine: 1, endLine: 75,
    extraTabs: [{ filePath: 'backend/page_quickstart/main.py', startLine: 1, endLine: 38 }],
    prompt: 'What do you know about me from my context?',
  },
  {
    id: 'human-in-the-loop', name: 'Human in the Loop - useHumanInTheLoop', videoName: 'HumanInTheLoop',
    docPath: 'human-in-the-loop', route: 'hitl-in-chat',
    ideFile: 'frontend/app/hitl-in-chat/page.tsx', startLine: 1, endLine: 37,
    extraTabs: [{ filePath: 'backend/page_hitl/agent.py', startLine: 1, endLine: 35 }],
    prompt: 'Can you show me two good options for a restaurant name?',
  },
  {
    id: 'use-interrupt', name: 'Human in the Loop - useInterrupt', videoName: 'UseInterrupt',
    docPath: 'human-in-the-loop/useInterrupt', route: 'use-interrupt',
    ideFile: 'frontend/app/use-interrupt/page.tsx', startLine: 1, endLine: 29,
    extraTabs: [{ filePath: 'backend/page_quickstart/main.py', startLine: 1, endLine: 38 }],
    prompt: 'I want to make a payment of $50 to Bob. Ask me to approve it first.',
  },
  {
    id: 'headless-interrupts', name: 'Human in the Loop - Headless Interrupts', videoName: 'HeadlessInterrupts',
    docPath: 'human-in-the-loop/headless', route: '',
    ideFile: 'backend/page_quickstart/main.py', startLine: 1, endLine: 38,
    prompt: '',
    docOnly: true, // the Agent Spec page prints no code ("Not available for agent-spec yet")
  },
  {
    id: 'governed-actions', name: 'Human in the Loop - Governed Actions', videoName: 'GovernedActions',
    docPath: 'human-in-the-loop/governed-actions', route: 'human-in-the-loop/governed-actions',
    ideFile: 'frontend/app/human-in-the-loop/governed-actions/governed.tsx', startLine: 127, endLine: 172,
    extraTabs: [
      { filePath: 'frontend/app/human-in-the-loop/governed-actions/page.tsx', startLine: 1, endLine: 17 },
      { filePath: 'backend/page_quickstart/main.py', startLine: 1, endLine: 38 },
    ],
    prompt: 'Send an email to bob@example.com saying the invoice is paid.',
  },
  {
    id: 'webmcp', name: 'Browser Agents - WebMCP', videoName: 'WebMCP',
    docPath: 'webmcp', route: 'webmcp',
    ideFile: 'frontend/app/webmcp/OrderSearch.tsx', startLine: 1, endLine: 35,
    extraTabs: [{ filePath: 'backend/page_quickstart/main.py', startLine: 1, endLine: 38 }],
    prompt: 'Which of my orders are shipped?',
  },
  {
    id: 'langgraph', name: 'Agent Spec - LangGraph runtime', videoName: 'LangGraphRuntime',
    docPath: 'langgraph', route: 'agent-spec-langgraph',
    ideFile: 'backend/page_langgraph/app.py', startLine: 1, endLine: 16,
    extraTabs: [{ filePath: 'frontend/app/agent-spec-langgraph/page.tsx', startLine: 1, endLine: 16 }],
    prompt: 'Tell me in one sentence what you can do.',
  },
  {
    id: 'wayflow', name: 'Agent Spec - WayFlow runtime', videoName: 'WayFlowRuntime',
    docPath: 'wayflow', route: 'agent-spec-wayflow',
    ideFile: 'backend/page_wayflow/app.py', startLine: 1, endLine: 16,
    extraTabs: [{ filePath: 'frontend/app/agent-spec-wayflow/page.tsx', startLine: 1, endLine: 16 }],
    prompt: 'Tell me in one sentence what you can do.',
  },
  {
    id: 'subagents', name: 'Multi-Agent - Sub-Agents', videoName: 'SubAgents',
    docPath: 'multi-agent/subagents', route: '',
    ideFile: 'backend/page_quickstart/main.py', startLine: 1, endLine: 38,
    prompt: '',
    docOnly: true, // the Agent Spec page prints no code ("Not available for agent-spec yet")
  },
];
