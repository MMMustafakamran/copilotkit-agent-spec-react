/**
 * Page id -> action. Pages not listed run the standard prompt-and-reply take.
 * Agent Spec + React.
 */
import { type ActionContext, type PageActionHandler, type PageRecordConfig } from '../core/types';
import { runStandardAction } from '../core/actions';
import { type Page } from 'playwright';

import { waitForPageReady } from '../core/page-ready';
import {
  runA2uiDynamicAction,
  runAgentTriggerAction,
  runDocumentStreamAction,
  runGenuiAction,
  runHeadlessThreadsAction,
  runKeyboardSendAction,
  runOpenGenUiAction,
  runPromptOrError,
  runRenderingInAppAction,
  runThreadsDrawerAction,
  runVoiceMicAction,
  SCRIPTED,
} from './agent-spec.actions';

/** Keys are page ids from `config/pages.config.ts`. Doctor flags any orphans. */
export const ACTION_MAP: Record<string, PageActionHandler> = {
  voice: runVoiceMicAction, // spoken through the fake mic (fakeMicWav)
  'human-in-the-loop': runPromptOrError,
  a2ui: runA2uiDynamicAction,
  'components-state-actions': runGenuiAction,
  components: runGenuiAction,
  'a2ui-dynamic': runA2uiDynamicAction,
  'a2ui-fixed': runPromptOrError,
  'tool-rendering': runPromptOrError, // stops at the run-error banner (gpt-6-luna 400)
  'rendering-in-app': runRenderingInAppAction, // harness route with agent="my_agent"
  'headless-threads': runHeadlessThreadsAction,
  hashbrown: runKeyboardSendAction,
  'prebuilt-components-copilot-threads-drawer': runThreadsDrawerAction,
  'headless-ui': runKeyboardSendAction,
  slots: runKeyboardSendAction,
  'json-render': runKeyboardSendAction,
  'components-catalogs': runKeyboardSendAction,
  'components-surfaces': runKeyboardSendAction,
  'components-theming': runKeyboardSendAction,
  'components-standard-catalog': runKeyboardSendAction,
  'components-from-a2ui': runKeyboardSendAction,
  'components-markdown-mode': runKeyboardSendAction,
  'components-transports': runKeyboardSendAction,
  'open-generative-ui': runOpenGenUiAction,
  'programmatic-control': runAgentTriggerAction,
  'state-streaming': runDocumentStreamAction,
  'state-rendering': runDocumentStreamAction,
  'mcp-apps': runPromptOrError,
  'tool-based': runPromptOrError,
  'frontend-tools': runPromptOrError,
  'governed-actions': runPromptOrError,
  webmcp: runPromptOrError,
  // Scripted takes (multimodal attach) override the entries above.
  ...SCRIPTED,
};

export async function executePageAction(
  page: Page,
  config: PageRecordConfig,
  rootPath: string,
  ctx: ActionContext,
): Promise<void> {
  if (!config.docOnly) await waitForPageReady(page, { label: config.id });

  const handler = ACTION_MAP[config.id] ?? runStandardAction;
  await handler(page, config, rootPath, ctx);
}
