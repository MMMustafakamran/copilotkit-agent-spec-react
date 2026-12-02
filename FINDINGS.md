# FINDINGS: Agent Spec, React

Open doc defects on the React section of the Agent Spec docs. Not probed yet: statuses come from the QA team's testing doc, the rest from the doc and the published adapter source (`ag-ui-agent-spec` 0.2.0) plus direct AG-UI calls to the page agents; the first probe run confirms each entry.

Stack: @copilotkit/react-core 1.91.0, @copilotkit/react-ui 1.91.0, @copilotkit/runtime 1.91.0, @ag-ui/client 1.0.2 (the quickstart's pin; latest 1.0.5), next 16.4.6, react 19.3.0 · ag-ui-agent-spec 0.2.0, pyagentspec 26.3.1, langgraph 1.2.24, wayflowcore 26.1.2 (backend/uv.lock) · Python 3.14 local / 3.13 CI, Node 26.7.0, npm 11 · Windows 11 Pro · docs https://docs.copilotkit.ai/agent-spec, snapshot 2026-12-02

Adapter facts used below (`ag_ui_agentspec` 0.2.0): `AgentSpecAgent.run` hands the runtime only `input_data.messages` and `thread_id` (`runtimes/langgraph_runner.py` `prepare_langgraph_agent_inputs`, `runtimes/wayflow_runner.py` `prepare_wayflow_agent_input`); `RunAgentInput.tools`, `context` and `state` are never read. The event exporter emits only RUN_STARTED/FINISHED, STEP_*, TEXT_MESSAGE_CHUNK, TOOL_CALL_CHUNK and TOOL_CALL_RESULT (no STATE_*, no REASONING_*). `message_content.py` `content_to_text` drops every non-text part "because neither runtime can take it". There is no interrupt support.

### [Quickstart](https://docs.copilotkit.ai/agent-spec/quickstart)

**Dev blockers**

**#1 Start from scratch: the with-agent-spec starter pins old preview packages.**
- **Doc:** "Use our starter repo template: https://github.com/CopilotKit/with-agent-spec." then `git clone ...`, `pnpm install`, `pnpm dev`.
- **Result:** the starter's `package.json` pins `@copilotkit/*` `0.0.0-mme-ag-ui-0-0-46-20260227141603`, `@ag-ui/*` `^0.0.46`, `@a2ui/lit` `^0.8.1`, `next` `16.0.10` (last commit 2026-03-17). Updating to today's packages breaks the build: "Export A2UIViewer doesn't exist in target module" (QA team). Already reported by the QA team.

**Minor notes**
- #2 Prerequisites say "Python 3.10 to 3.13"; the LangGraph and WayFlow pages say "Python 3.10 to 3.14". The install step pins `@ag-ui/client@1.0.2` (current 1.0.5). The "Use an existing agent" path itself works as written (main.py in the cloned adapter, `uv run main.py`, checked 2026-12-02 on a spare port).

### [HITL Overview](https://docs.copilotkit.ai/agent-spec/human-in-the-loop) · [Tool Call Rendering](https://docs.copilotkit.ai/agent-spec/generative-ui/tool-rendering)

**Dev blockers**

**#3 Any Agent Spec agent with a tool fails on the docs' model `gpt-6-luna`: OpenAI 400 on every run.**
- **Doc:** the quickstart sets `export OPENAI_MODEL=gpt-6-luna` and `model_id=os.getenv("OPENAI_MODEL", "gpt-6-luna")`; Tool Call Rendering's `agent.py` uses `model_id="gpt-6-luna"`; HITL Overview: "Declare the same tool as a `ClientTool` in your Agent Spec config ... The two options appear as buttons in the chat."
- **Error:** `RUN_ERROR` on every run (HITL agent 4/4, Tool Call Rendering agent 1/1, direct AG-UI calls 2026-12-02): `BadRequestError: Error code: 400 - {'error': {'message': "Function tools with reasoning_effort are not supported for gpt-6-luna in /v1/chat/completions. To use function tools, use /v1/responses or set reasoning_effort to 'none'." ...}}`. Same error on the WayFlow runtime (an Agent Spec agent with a `ClientTool`, run in-process). `OpenAiCompatibleConfig` goes through `/v1/chat/completions` on both runtimes, so no ServerTool or ClientTool works on the docs' model; the same agent with no tool replies normally. The stream also sends `RUN_FINISHED` before `RUN_ERROR`.
- HITL Overview never shows the `Agent` the `ClientTool` goes into ("Add `offer_options_tool` to the `tools` list of your `Agent`"); harness: `backend/page_hitl/agent.py` (`ADDED:`, the quickstart's agent plus the tool). The QA team marked HITL Overview ✅; ours fails on every run: new.

### [Frontend Tools](https://docs.copilotkit.ai/agent-spec/frontend-tools) · [Components as Tools](https://docs.copilotkit.ai/agent-spec/generative-ui/tool-based) · [A2UI](https://docs.copilotkit.ai/agent-spec/generative-ui/a2ui) · [Dynamic Schema A2UI](https://docs.copilotkit.ai/agent-spec/generative-ui/a2ui/dynamic-schema) · [Components and surfaces](https://docs.copilotkit.ai/agent-spec/generative-ui/components) (and its 8 sub-pages) · [MCP Apps](https://docs.copilotkit.ai/agent-spec/generative-ui/mcp-apps) · [Open Generative UI](https://docs.copilotkit.ai/agent-spec/generative-ui/open-generative-ui)

**Dev blockers**

**#4 Tools registered in the browser or injected by the runtime never reach the Agent Spec agent.**
- **Doc:** Frontend Tools: "The agent can then call it like any other tool and your frontend runs it in the browser." A2UI: "it enables A2UI and it injects the A2UI tool into your agent." Components and surfaces: "Your agent must pass the run's tools and context to its model". No page gives an Agent Spec `ClientTool` for these tools (only HITL Overview says a browser tool must be one), and most carry "Not available for agent-spec yet" with the main snippet empty (Components as Tools "Pass the schema and your component to useComponent:", Dynamic Schema definitions / renderers / catalog / provider, MCP Apps "Add your MCP server to mcpApps.servers on CopilotRuntime:", Open Generative UI runtime and page).
- **Result:** the agent replies in text; no tool is called, nothing renders. Observed 2026-12-02: a run to the quickstart agent with a `change_background` entry in `tools`, asked to use it or "say exactly NO TOOL", answered "NO TOOL" (the adapter never reads `RunAgentInput.tools`); with a `ClientTool`, #3 applies. Already reported by the QA team on every page here except A2UI (no team row).

### [Reasoning](https://docs.copilotkit.ai/agent-spec/generative-ui/reasoning) · [Reasoning Messages](https://docs.copilotkit.ai/agent-spec/custom-look-and-feel/reasoning-messages)

**Dev blockers**

**#6 No reasoning card: the Agent Spec adapter emits no reasoning events.**
- **Doc:** "when a `REASONING_MESSAGE_*` event arrives from the agent, the chat renders it inline". Reasoning: "Not available for agent-spec yet", its `page.tsx` / `reasoning-block.tsx` tabs are empty.
- **Result (expected):** only the final answer, no "Thinking…" card. Already reported by the QA team.

### [Multimodal Attachments](https://docs.copilotkit.ai/agent-spec/multimodal-attachments)

**Dev blockers**

**#7 Attached files never reach the Agent Spec agent.**
- **Doc:** "attach files (images, PDFs, audio, video) that the AI can see and respond to". No Agent Spec note.
- **Result (expected):** the file uploads; the agent answers as if there were no attachment (`content_to_text`: "Every other part ... is skipped with a warning"). Already reported by the QA team.

### [Shared State](https://docs.copilotkit.ai/agent-spec/shared-state) · [State Rendering](https://docs.copilotkit.ai/agent-spec/generative-ui/state-rendering) · [State Streaming](https://docs.copilotkit.ai/agent-spec/shared-state/streaming)

**Dev blockers**

**#8 Shared-state pages with no Agent Spec code; Agent Spec has no shared state.**
- **Doc:** State Rendering and Shared State: "It has no shared-state sync, so the `useAgent` state patterns on this page are not available for Agent Spec." State Streaming prints no code ("Not available for agent-spec yet"); State Rendering step 3 ("Subscribe to the agent state ...") prints no code.
- **Result (expected):** the state UI stays empty. Already reported by the QA team ("Missing Code").

### [Agent Read-Only Context](https://docs.copilotkit.ai/agent-spec/shared-state/agent-readonly)

**Dev blockers**

**#9 No code for Agent Spec, and `useAgentContext` values never reach the agent.**
- **Doc:** "Not available for agent-spec yet"; the page prints no code.
- **Result:** the agent knows nothing from the context. Observed 2026-12-02: a run with `context` = the user's name, asked "What is my name? If you do not know, say exactly UNKNOWN.", answered "UNKNOWN" (the adapter never reads `RunAgentInput.context`). Already reported by the QA team.

### [Pausing the Agent for Input](https://docs.copilotkit.ai/agent-spec/human-in-the-loop/useInterrupt)

**Dev blockers**

**#10 `useInterrupt` documented for a framework with no interrupts.**
- **Doc:** "Not available for agent-spec yet"; HITL Overview: "Agent Spec agents have no interrupts, so `useInterrupt` does not apply."
- **Result (expected):** no approval card ever shows. Already reported by the QA team ("Missing Code").

### [Tool Call Rendering](https://docs.copilotkit.ai/agent-spec/generative-ui/tool-rendering)

**Dev blockers**

**#11 `get_weather` returns a plain string; the renderer parses JSON.**
- **Doc:** `return f"The weather in {location} is sunny."` (agent.py) vs `parseJsonResult<WeatherResult>(result)` and `temperature={parsed.temperature}` (tool-renderers.tsx); "The `WeatherCard` renders with the temperature from `result`."
- **Result (expected, once #3 is past):** the card completes with "--" in every field. The default and custom catch-all samples are "Not available for agent-spec yet". Already reported by the QA team (with #3).

### [Hashbrown](https://docs.copilotkit.ai/agent-spec/generative-ui/hashbrown)

**Dev blockers**

**#12 `HashBrownRenderMessage` is never defined or imported.**
- **Doc:** "Register `HashBrownRenderMessage` in the `assistantMessage` slot of `CopilotChat`:"; step 1 ("Wrap the chat in HashBrownDashboard") prints no code.
- **Error:** `ReferenceError: HashBrownRenderMessage is not defined` (QA team). Already reported.

### [JSON Render](https://docs.copilotkit.ai/agent-spec/generative-ui/json-render) · [Hashbrown](https://docs.copilotkit.ai/agent-spec/generative-ui/hashbrown)

**Dev blockers**

**#13 The catalog / renderer files are never printed and no Agent Spec agent emits the spec.**
- **Doc:** JSON Render: "Copy catalog.ts and registry.tsx" (neither is printed); both pages: "Not available for agent-spec yet"; the Backend section shows only an example output.
- **Result (expected):** a plain text reply, no dashboard. Already reported by the QA team ("Missing Code").

### [Governed Action Approval UI](https://docs.copilotkit.ai/agent-spec/human-in-the-loop/governed-actions)

**Dev blockers**

**#14 Only LangGraph Python backend code for the approval.**
- **Doc:** "In a LangGraph Python agent, the tool calls interrupt() with the action and checks the resume value:" followed by a `langgraph.types.interrupt` agent. No Agent Spec agent or `ClientTool`.
- **Result (expected):** no approval card. Already reported by the QA team.

### [WebMCP](https://docs.copilotkit.ai/agent-spec/webmcp)

**Dev blockers**

**#15 `searchOrders` is never defined.**
- **Doc:** `const orders = await searchOrders(status);` with no definition or import on the page (harness stub). The tool also never reaches the agent (#4).
- **Result (expected):** the agent never calls `searchOrders`. Already reported by the QA team ("Search Orders Missing").

### [Components and surfaces](https://docs.copilotkit.ai/agent-spec/generative-ui/components)

**Dev blockers**

**#16 The runtime step is BuiltInAgent code (wrong framework).**
- **Doc:** `app/api/copilotkit/[[...slug]]/route.ts` with `new BuiltInAgent({ ... })` and `agents: { default: agent }`; its `@tanstack/*` imports are never installed. On the Agent Spec agent (harness), #4 applies. Already reported by the QA team (also "Module not found: Can't resolve 'maplibre-gl'").

### [Fixed Schema A2UI](https://docs.copilotkit.ai/agent-spec/generative-ui/a2ui/fixed-schema)

**Dev blockers**

**#22 Renderers and catalog steps empty; no Agent Spec agent owns `display_flight`.**
- **Doc:** "Not available for agent-spec yet"; "Your agent owns the tool" with no Agent Spec agent.
- **Result (expected):** no flight card. Already reported by the QA team ("Missing Code").

### Minor notes (other pages)
- #17 [Headless UI](https://docs.copilotkit.ai/agent-spec/custom-look-and-feel/headless-ui): no code for Agent Spec ("Not available for agent-spec yet. This sample comes from the showcase's `headless-simple` demo", both samples). The Built-in Agent page's headless chat it links to runs on the Agent Spec agent (harness: those files, `ADDED:`). The QA team marked it ❌ ("Section Not Available").
- #18 [LangGraph](https://docs.copilotkit.ai/agent-spec/langgraph) / [WayFlow](https://docs.copilotkit.ai/agent-spec/wayflow): `backend/app.py` reads `agent.json`, which neither page gives (harness: `backend/make_agent_json.py`, `ADDED:`, the quickstart's agent); the UI step only says "make sure your agent runs on port 8000".
- #19 [Headless Threads](https://docs.copilotkit.ai/agent-spec/headless-threads): Next.js 16 (`cacheComponents`, the create-next-app default) reports "Next.js encountered the unstable value require('node:crypto').randomUUID() in a Client Component"; `agent` and `verifyAppSession` are used but never defined. Kept visible (no Suspense wrapper).
- #20 [CopilotChat](https://docs.copilotkit.ai/agent-spec/prebuilt-components/chat), [CopilotSidebar](https://docs.copilotkit.ai/agent-spec/prebuilt-components/sidebar), [CopilotPopup](https://docs.copilotkit.ai/agent-spec/prebuilt-components/popup), [CSS](https://docs.copilotkit.ai/agent-spec/custom-look-and-feel/css), [Voice](https://docs.copilotkit.ai/agent-spec/voice), [Programmatic Control](https://docs.copilotkit.ai/agent-spec/programmatic-control): "Not available for agent-spec yet" and the code-example tabs are empty; the code is on the Built-in Agent page the banner links to and runs on the Agent Spec agent (Voice: that page's runtime uses `createBuiltInAgent`, swapped for the Agent Spec agent).
- #21 [Open, close, and feedback](https://docs.copilotkit.ai/agent-spec/prebuilt-components/chat-controls): `analytics` is used in the feedback handlers but never defined (harness stub).
- #23 [Render agent state in your app](https://docs.copilotkit.ai/agent-spec/shared-state/rendering-in-app): `<CopilotKit runtimeUrl="/api/copilotkit">` names no agent, so `useAgent()` looks for `default`; the harness copy adds `agent="my_agent"` (the quickstart's name).

### Build-only
- #24 [Voice](https://docs.copilotkit.ai/agent-spec/voice) (Built-in Agent page code): `SampleAudioButtonProps` is never defined (tsc only).
- #25 [Quickstart](https://docs.copilotkit.ai/agent-spec/quickstart): the install step pins `@ag-ui/client@1.0.2` while `@copilotkit/runtime` 1.91.0 brings `@ag-ui/client` 1.0.5, so `agents: { my_agent: new HttpAgent(...) }` fails `tsc` with TS2769 "Type 'HttpAgent' is missing the following properties from type 'AbstractAgent': _threadId, _maxEnforcedEntries, maxEnforcedEntries" (every runtime route built on it). `npm run dev` runs fine.
