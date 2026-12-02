"use client";
// Doc: generative-ui/a2ui/fixed-schema "Pass the catalog to the provider" (app/page.tsx), verbatim;
// HARNESS: runtimeUrl/agent of this route's own runtime (/api/copilotkit-a2ui-fixed-schema holds the page's
// "Turn off tool injection" runtime snippet) and the layout around the chat.

import React from "react";
import { CopilotKit } from "@copilotkit/react-core/v2";

import { catalog } from "./a2ui/catalog";
import { Chat } from "./chat";

export default function A2UIFixedSchemaDemo() {
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit-a2ui-fixed-schema" // CHANGED: doc "/api/copilotkit"; this page's runtime snippet lives in its own route
      agent="a2ui-fixed-schema" // HARNESS: the agent name of the page's runtime snippet
      a2ui={{ catalog }}
    >
      <div className="flex justify-center items-center h-screen w-full">
        <div className="h-full w-full max-w-4xl">
          <Chat />
        </div>
      </div>
    </CopilotKit>
  );
}
