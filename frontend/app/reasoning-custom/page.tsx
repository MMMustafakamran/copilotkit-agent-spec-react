"use client"; // ADDED: Next.js route file; the snippet has no directive
// Doc: https://docs.copilotkit.ai/agent-spec/custom-look-and-feel/reasoning-messages ("Custom Header"), verbatim.
import { CopilotChat } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";

function CustomHeader({
  isOpen,
  label,
  hasContent,
  isStreaming,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  isOpen?: boolean;
  label?: string;
  hasContent?: boolean;
  isStreaming?: boolean;
}) {
  return (
    <button
      className="flex w-full items-center gap-2 px-3 py-2 text-sm font-medium"
      {...props}
    >
      {isStreaming ? "🧠" : "💡"}
      <span>{label}</span>
      {hasContent && (
        <span className="ml-auto text-xs">{isOpen ? "Hide" : "Show"}</span>
      )}
    </button>
  );
}

export default function Page() { // ADDED: route wrapper for the snippet's bare JSX
  return (
<CopilotChat
  messageView={{
    reasoningMessage: { header: CustomHeader },
  }}
/>
  );
}
