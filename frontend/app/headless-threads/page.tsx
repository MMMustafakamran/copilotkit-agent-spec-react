"use client"; // ADDED: route file
// ADDED: the Headless Threads page never shows where App goes or which provider wraps it.
// Mounted under a CopilotKit provider pointing at the doc's server.ts runtime
// (app/api/copilotkit-threads/[[...slug]]/route.ts), whose agent is "default" (useThreads asks for "default").
import { CopilotKit } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { App } from "./App";

export default function HeadlessThreadsPage() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit-threads" agent="default">
      <App />
    </CopilotKit>
  );
}
