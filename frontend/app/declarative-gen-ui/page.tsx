"use client";
// ADDED: not on the Agent Spec page (its definitions/renderers/catalog/provider steps are empty, "Not available for agent-spec yet"); from the Built-in Agent page the banner links to.
// Serves A2UI (generative-ui/a2ui, whose provider snippet has the same a2ui={{ catalog: myCatalog }} prop) and Dynamic Schema.
// HARNESS: /api/copilotkit-declarative-gen-ui runs agent "declarative-gen-ui" on the quickstart Agent Spec agent (:8590/quickstart/).

import React from "react";
import { CopilotKit } from "@copilotkit/react-core/v2";

import { myCatalog } from "./a2ui/catalog";
import { Chat } from "./chat";

export default function DeclarativeGenUIDemo() {
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit-declarative-gen-ui"
      agent="declarative-gen-ui"
      a2ui={{ catalog: myCatalog }}
    >
      <div className="flex justify-center items-center h-screen w-full">
        <div className="h-full w-full max-w-4xl">
          <Chat />
        </div>
      </div>
    </CopilotKit>
  );
}
