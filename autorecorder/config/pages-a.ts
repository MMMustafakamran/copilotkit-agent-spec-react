/**
 * Group A pages (prebuilt components, look and feel, threads, frontend tools, ...) of
 * https://docs.copilotkit.ai/agent-spec. Spread into PAGES in pages.config.ts.
 * No page here gives an Agent Spec agent of its own: every agent name runs the quickstart's agent
 * (backend/page_quickstart/main.py, /quickstart/ on :8590); names: frontend/harness/agents-a.ts.
 */
const QUICKSTART_TAB = { filePath: 'backend/page_quickstart/main.py', startLine: 1, endLine: 38 };

export const PAGES_A = [
  {
    id: 'prebuilt-chat', name: 'Prebuilt Components - Chat', videoName: 'PrebuiltChat',
    docPath: 'prebuilt-components/chat', route: 'agentic-chat',
    ideFile: 'frontend/app/agentic-chat/page.tsx', startLine: 1, endLine: 18,
    extraTabs: [QUICKSTART_TAB],
    prompt: 'Tell me a one-line joke.',
  },
  {
    id: 'prebuilt-sidebar', name: 'Prebuilt Components - Sidebar', videoName: 'PrebuiltSidebar',
    docPath: 'prebuilt-components/sidebar', route: 'prebuilt-sidebar',
    ideFile: 'frontend/app/prebuilt-sidebar/page.tsx', startLine: 1, endLine: 16,
    extraTabs: [QUICKSTART_TAB],
    prompt: 'Say hi!',
  },
  {
    id: 'prebuilt-popup', name: 'Prebuilt Components - Popup', videoName: 'PrebuiltPopup',
    docPath: 'prebuilt-components/popup', route: 'prebuilt-popup',
    ideFile: 'frontend/app/prebuilt-popup/page.tsx', startLine: 1, endLine: 22,
    extraTabs: [QUICKSTART_TAB],
    prompt: 'Say hi from the popup!',
  },
  {
    id: 'chat-controls', name: 'Prebuilt Components - Chat Controls', videoName: 'ChatControls',
    docPath: 'prebuilt-components/chat-controls', route: 'prebuilt-components/chat-controls/feedback',
    ideFile: 'frontend/app/prebuilt-components/chat-controls/feedback/page.tsx', startLine: 1, endLine: 32,
    extraTabs: [
      { filePath: 'frontend/app/prebuilt-components/chat-controls/open-state/page.tsx', startLine: 1, endLine: 20 },
      { filePath: 'frontend/app/prebuilt-components/chat-controls/programmatic/page.tsx', startLine: 1, endLine: 40 },
    ],
    prompt: 'Give me a link to the React docs and a short heading.',
  },
  {
    id: 'programmatic-control', name: 'Programmatic Control', videoName: 'ProgrammaticControl',
    docPath: 'programmatic-control', route: 'programmatic-control',
    ideFile: 'frontend/app/programmatic-control/AgentTrigger.tsx', startLine: 1, endLine: 39,
    extraTabs: [
      { filePath: 'frontend/app/programmatic-control/page.tsx', startLine: 1, endLine: 18 },
      QUICKSTART_TAB,
    ],
    // The take clicks "Run agent" (the page's button sends "Summarize the latest sales data").
    prompt: 'Summarize the latest sales data',
  },
  {
    id: 'css', name: 'Custom Look and Feel - CSS', videoName: 'CSS',
    docPath: 'custom-look-and-feel/css', route: 'chat-customization-css',
    ideFile: 'frontend/app/chat-customization-css/page.tsx', startLine: 1, endLine: 21,
    extraTabs: [{ filePath: 'frontend/app/chat-customization-css/theme.css', startLine: 1, endLine: 60 }],
    prompt: 'Hi! In one sentence, what can you do?',
  },
  {
    id: 'slots', name: 'Custom Look and Feel - Slots', videoName: 'Slots',
    docPath: 'custom-look-and-feel/slots', route: 'chat-slots',
    ideFile: 'frontend/app/chat-slots/chat.tsx', startLine: 1, endLine: 12,
    extraTabs: [{ filePath: 'frontend/app/chat-slots/custom/chat.tsx', startLine: 1, endLine: 22 }],
    prompt: 'Write a short sonnet about AI.',
  },
  {
    id: 'markdown', name: 'Custom Look and Feel - Markdown', videoName: 'Markdown',
    docPath: 'custom-look-and-feel/markdown', route: 'custom-look-and-feel/markdown/tags',
    ideFile: 'frontend/app/custom-look-and-feel/markdown/tags/page.tsx', startLine: 1, endLine: 38,
    prompt: 'Reply with a markdown h2 heading and a link to https://react.dev',
  },
  {
    id: 'headless-ui', name: 'Custom Look and Feel - Headless UI', videoName: 'HeadlessUI',
    docPath: 'custom-look-and-feel/headless-ui', route: 'headless-simple',
    ideFile: 'frontend/app/headless-simple/chat.tsx', startLine: 1, endLine: 118,
    extraTabs: [{ filePath: 'frontend/app/headless-simple/page.tsx', startLine: 1, endLine: 18 }],
    prompt: 'What is the weather in Tokyo?',
  },
  {
    id: 'reasoning-messages', name: 'Custom Look and Feel - Reasoning Messages', videoName: 'ReasoningMessages',
    docPath: 'custom-look-and-feel/reasoning-messages', route: 'reasoning-custom',
    ideFile: 'frontend/app/reasoning-custom/page.tsx', startLine: 1, endLine: 40,
    extraTabs: [QUICKSTART_TAB],
    prompt: 'What is 17 times 23? Think step by step.',
    timeouts: { replyStartMs: 180000, replyStreamMs: 180000 },
  },
  {
    id: 'reasoning', name: 'Generative UI - Reasoning (default)', videoName: 'Reasoning',
    docPath: 'generative-ui/reasoning', route: 'reasoning-default',
    ideFile: 'frontend/app/reasoning-default/page.tsx', startLine: 1, endLine: 24,
    extraTabs: [QUICKSTART_TAB],
    prompt: 'What is 17 times 23? Think step by step.',
    timeouts: { replyStartMs: 180000, replyStreamMs: 180000 },
  },
  {
    id: 'multimodal', name: 'Multimodal Attachments', videoName: 'Multimodal',
    docPath: 'multimodal-attachments', route: 'multimodal',
    ideFile: 'frontend/app/multimodal/page.tsx', startLine: 1, endLine: 18,
    extraTabs: [QUICKSTART_TAB],
    prompt: 'What is in this image?',
  },
  {
    id: 'voice', name: 'Voice', videoName: 'Voice',
    docPath: 'voice', route: 'voice',
    ideFile: 'frontend/app/voice/page.tsx', startLine: 1, endLine: 23,
    extraTabs: [
      { filePath: 'frontend/app/api/copilotkit-voice/[[...slug]]/route.ts', startLine: 1, endLine: 35 },
      { filePath: 'frontend/lib/transcription-service.ts', startLine: 1, endLine: 20 },
      { filePath: 'frontend/app/voice/sample-audio-button.tsx', startLine: 1, endLine: 18 },
      { filePath: 'frontend/app/voice/voice-chat.tsx', startLine: 1, endLine: 20 },
    ],
    // Spoken through the mic, not typed: assets/voice-prompt.wav (Windows SAPI voice) is the take's fake mic.
    prompt: 'What is the weather in Tokyo?',
    fakeMicWav: 'assets/voice-prompt.wav',
    timeouts: { replyStartMs: 120_000, replyStreamMs: 90_000 },
  },
  {
    id: 'prebuilt-components-copilot-threads-drawer', name: 'Prebuilt Components - Threads Drawer', videoName: 'ThreadsDrawer',
    docPath: 'prebuilt-components/copilot-threads-drawer', route: 'threads-drawer',
    ideFile: 'frontend/app/threads-drawer/page.tsx', startLine: 1, endLine: 20,
    extraTabs: [QUICKSTART_TAB],
    prompt: 'Say hi in five words.',
  },
  {
    id: 'headless-threads', name: 'Headless Threads', videoName: 'HeadlessThreads',
    docPath: 'headless-threads', route: 'headless-threads',
    ideFile: 'frontend/app/api/copilotkit-threads/[[...slug]]/route.ts', startLine: 1, endLine: 50,
    extraTabs: [
      { filePath: 'frontend/app/headless-threads/ThreadSidebar.tsx', startLine: 1, endLine: 38 },
      { filePath: 'frontend/app/headless-threads/App.tsx', startLine: 1, endLine: 17 },
    ],
    prompt: 'Say hi in five words.',
  },
  {
    id: 'frontend-tools', name: 'App Control - Frontend Tools', videoName: 'FrontendTools',
    docPath: 'frontend-tools', route: 'frontend-tools',
    ideFile: 'frontend/app/frontend-tools/page.tsx', startLine: 1, endLine: 48,
    extraTabs: [QUICKSTART_TAB],
    prompt: 'Change the background to a blue gradient.',
  },
];
