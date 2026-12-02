"use client"; // ADDED: Next.js route file
// Doc: https://docs.copilotkit.ai/agent-spec/custom-look-and-feel/markdown ("Replace the renderer"), verbatim
import { CopilotChat } from "@copilotkit/react-core/v2";

const PlainText = ({ content }: { content: string }) => (
  <pre className="whitespace-pre-wrap">{content}</pre>
);

export default function Page() { // ADDED: route wrapper
  return (
    <CopilotChat
      messageView={{ assistantMessage: { markdownRenderer: PlainText } }}
    />
  );
}
