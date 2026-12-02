// CHANGED: agent names the guide pages use but no doc step registers. Group file, owned by one builder.
// Group A (chat, look and feel, threads, frontend tools). These pages give no Agent Spec agent of their own,
// so each name points at the quickstart's agent (backend/page_quickstart/main.py, /quickstart on :8590).
import { HttpAgent } from "@ag-ui/client";

const QUICKSTART = "http://localhost:8590/quickstart/"; // CHANGED: agent server (never 8000)
const quickstart = () => new HttpAgent({ url: QUICKSTART });

export const harnessAgents: Record<string, HttpAgent> = {
  agentic_chat: quickstart(), // prebuilt-components/chat
  "prebuilt-sidebar": quickstart(), // prebuilt-components/sidebar
  "prebuilt-popup": quickstart(), // prebuilt-components/popup
  "chat-customization-css": quickstart(), // custom-look-and-feel/css
  "headless-simple": quickstart(), // custom-look-and-feel/headless-ui
  "headless-complete": quickstart(), // the headless-complete route (MCP Apps page's demo too)
  "reasoning-default": quickstart(), // generative-ui/reasoning
  "my-agent": quickstart(), // multimodal-attachments
  frontend_tools: quickstart(), // frontend-tools
  // CHANGED: the Threads Drawer page's provider has no agent, so the drawer and chat resolve "default".
  default: quickstart(), // prebuilt-components/copilot-threads-drawer
  programmatic_control: quickstart(), // programmatic-control (in-content, linked from Headless UI and Shared State)
};
