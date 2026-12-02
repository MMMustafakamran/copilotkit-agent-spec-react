import { join } from 'node:path';
import { type Page } from 'playwright';
import { type PageActionHandler } from '../core/types';
import { sendPrompt, waitForAgentResponseCompletion } from '../core/actions';
import { idleNudge, sleep } from '../core/overlays/cursor';
import { glideClick, glideTo } from '../core/glide-click';
import { runStandardAction } from '../core/actions';
import { ensureOverlays } from '../core/overlays/taskbar';
import { checkpoint, mark, probeText } from '../core/timeline';
import { SELECTORS } from '../config/selectors.config';
import { runEnded, waitForUiOrRunEnd } from '../core/run-watch';

/** Probe: the last assistant message's text (null when there is none). Read-only. */
const lastReply = (page: Page) => () => probeText(page.locator(SELECTORS.assistantMessage).last());
/** Probe: the error banner's text (null when there is no banner). */
const bannerText = (page: Page) => () =>
  probeText(page.getByText(/^(Show|Hide) Details$/).first().locator('xpath=ancestor::*[3]'));

/**
 * Prompt, then whichever comes first: CopilotKit's run-error banner (the take fails there) or a
 * normal reply.
 */
const promptOrError: PageActionHandler = async (page, config, root, ctx) => {
  const input = page.locator('textarea').first();
  if (!(await input.isVisible().catch(() => false))) {
    // No chat on the page (e.g. the page crashed): let the standard take record and report it.
    await runStandardAction(page, config, root, ctx);
    return;
  }
  const msgCount = await sendPrompt(page, config.prompt, { timeoutMs: 15000 });
  const errored = await Promise.race([
    errorBanner(page).waitFor({ state: 'visible', timeout: 180000 }).then(() => true),
    waitForAgentResponseCompletion(page, 2500, msgCount).then(() => false),
  ]).catch(() => false);
  if (errored) {
    mark('error');
    void checkpoint('error', 'run error details visible', bannerText(page));
    ctx.fail('The run failed with an error banner.');
    return;
  }
  void checkpoint('reply', 'agent reply rendered', lastReply(page));
  await sleep(2500);
};

/** The prompt take, stopping at an error banner. */
export const runPromptOrError: PageActionHandler = promptOrError;
/** CopilotKit's run-error banner (its "Show Details" control). */
function errorBanner(page: Page) {
  return page.getByText('Show Details', { exact: true }).first();
}

/**
 * Send by keyboard (click the box, type, Enter) instead of the recorder's click-the-send-button
 * path. On these full-height chat pages the recorder's send never reached the runtime (no user
 * message appeared), while type + Enter works on the same page. Then wait for the reply as usual.
 */
const RENDERS_SURFACE = (id: string) => /^components/.test(id);
const keyboardSend: PageActionHandler = async (page, config, _root, ctx) => {
  const { getAssistantMessageCount } = await import('../core/actions');
  const input = page.locator('textarea:visible, [contenteditable="true"]:visible').first();
  await input.waitFor({ state: 'visible', timeout: 60000 });
  await sleep(2000);
  const before = await getAssistantMessageCount(page);
  const surfacesBefore = await page.evaluate(() => document.querySelectorAll('[data-generative-ui-surface], .a2ui-surface').length).catch(() => 0);
  await glideClick(page, input);
  await sleep(300);
  await page.keyboard.type(config.prompt, { delay: 45 });
  await sleep(400);
  if (!(await input.inputValue().catch(() => config.prompt)).trim()) await input.fill(config.prompt);
  const sentAt = Date.now();
  await page.keyboard.press('Enter');
  const errored = await Promise.race([
    errorBanner(page).waitFor({ state: 'visible', timeout: 180000 }).then(() => true),
    waitForAgentResponseCompletion(page, 2500, before).then(() => false),
    // Generative-UI pages often answer with a surface only (no assistant text), which the
    // text-based reply check never sees. A new surface counts as the reply.
    // Gives up once the agent run ended and the screen stayed still (core/run-watch.ts); 180 s cap.
    waitForUiOrRunEnd(
      page,
      page.waitForFunction(
        (n) => document.querySelectorAll('[data-generative-ui-surface], .a2ui-surface').length > n,
        surfacesBefore,
        { timeout: 180000, polling: 500 },
      ),
      { timeoutMs: 180000, sinceT: sentAt },
    ).then(async (r) => {
      if (r.ui) { await sleep(6000); return false; }
      return null; // run over, nothing rendered: the reply checkpoint fails below
    }),
  ]).catch((e) => {
    ctx.fail(`No reply after a keyboard send: ${String(e).slice(0, 160)}`);
    return null;
  });
  if (errored) {
    mark('error');
    void checkpoint('error', 'run error details visible', bannerText(page));
    ctx.fail('The run failed with an error banner.');
    return;
  }
  // A reply is either assistant text or a new generative-UI surface; record both.
  void checkpoint('reply', 'agent reply rendered', lastReply(page), { ok: () => errored === false });
  // Only the Components pages render a surface. Hashbrown / JSON Render draw inside the assistant
  // message and the threads / shared-state pages render none, so a surface check there always
  // failed on all four.
  if (RENDERS_SURFACE(config.id)) void checkpoint('surface', 'generative-UI surface rendered', async () => {
    const n = await page.evaluate(() => document.querySelectorAll('[data-generative-ui-surface], .a2ui-surface').length).catch(() => 0);
    return n > surfacesBefore ? `${n - surfacesBefore} new surface(s)` : null;
  });
  await sleep(2500);
};
export const runKeyboardSendAction: PageActionHandler = keyboardSend;
// ---------------------------------------------------------------------------------------------
// Scripted takes: pages whose feature only shows after an interaction (change a setting, attach a
// file, toggle state).
// ---------------------------------------------------------------------------------------------
type Step =
  | { goto: string; holdMs?: number }
  | { click: string; holdMs?: number; optional?: boolean }
  | { select: number; value: string }
  | { prompt: string }
  | { waitText: string; timeoutMs?: number }
  | { waitGone: string; timeoutMs?: number }
  | { press: string; holdMs?: number }
  | { attach: string; holdMs?: number }
  | { holdMs: number };

const BASE = process.env.FRONTEND_URL || 'http://localhost:3390';

function scripted(steps: Step[]): PageActionHandler {
  return async (page, config, root, ctx) => {
    for (const s of steps) {
      if ('goto' in s) {
        mark('demo', s.goto);
        await page.goto(BASE + s.goto, { waitUntil: 'load' }).catch(() => {});
        await sleep(s.holdMs ?? 4000);
      } else if ('click' in s) {
        const el = page.getByText(s.click, { exact: false }).first();
        // optional: a control that only shows sometimes (the dev inspector's hide button); absent = skip, not a 60 s stall.
        const seen = await el.waitFor({ state: 'visible', timeout: s.optional ? 6000 : 60000 }).then(() => true).catch((e) => {
          if (s.optional) return false;
          throw e;
        });
        if (!seen) continue;
        await glideClick(page, el);
        await sleep(s.holdMs ?? 1500);
      } else if ('select' in s) {
        const el = page.locator('select').nth(s.select);
        await glideTo(page, el, 600);
        await el.selectOption(s.value);
        await sleep(1200);
      } else if ('press' in s) {
        // Send what is already in the composer (e.g. text the page itself inserted).
        await page.locator('textarea').first().focus().catch(() => {});
        await page.keyboard.press(s.press);
        await sleep(s.holdMs ?? 1500);
      } else if ('attach' in s) {
        // The doc's own path: the chat's + button -> "Add attachments" -> pick a file (repo-relative).
        mark('click', 'attach');
        await glideClick(page, page.locator('[data-testid="copilot-add-menu-button"]').first());
        await sleep(900);
        const chooser = page.waitForEvent('filechooser', { timeout: 15000 });
        await glideClick(page, page.getByRole('menuitem', { name: /add attachments/i }).first());
        const fc = await chooser;
        await fc.setFiles(join(root, s.attach));
        const chip = await page.locator('[data-testid="copilot-attachment-queue"] img').first()
          .waitFor({ state: 'visible', timeout: 15000 }).then(() => true).catch(() => false);
        void checkpoint('attach', 'attachment preview above the input', async () => (chip ? s.attach : null));
        if (!chip) ctx.fail(`The attachment ${s.attach} never showed in the input.`);
        await sleep(s.holdMs ?? 2500);
      } else if ('prompt' in s) {
        await keyboardSend(page, { ...config, prompt: s.prompt }, root, ctx);
      } else if ('waitText' in s) {
        const ok = await page.getByText(s.waitText, { exact: false }).first()
          .waitFor({ state: 'visible', timeout: s.timeoutMs ?? 120000 }).then(() => true).catch(() => false);
        void checkpoint('text', `"${s.waitText}" visible`, () => probeText(page.getByText(s.waitText, { exact: false })));
        if (!ok) ctx.fail(`Expected "${s.waitText}" on screen; it never appeared.`);
        await sleep(2500);
      } else if ('waitGone' in s) {
        await page.getByText(s.waitGone, { exact: false }).first()
          .waitFor({ state: 'hidden', timeout: s.timeoutMs ?? 240000 }).catch(() => ctx.fail(`"${s.waitGone}" never finished.`));
        const gone = s.waitGone;
        void checkpoint('done', `"${gone}" finished (no longer visible)`, async () =>
          !(await page.getByText(gone, { exact: false }).first().isVisible().catch(() => false)));
        await sleep(4000);
      } else {
        await sleep(s.holdMs);
      }
    }
  };
}
export const SCRIPTED: Record<string, PageActionHandler> = {
  // The doc's attach path (+ button, pick a file), not the showcase's "Try with sample image"
  // button (that click attached nothing).
  multimodal: scripted([
    { attach: 'frontend/public/demo-files/sample.png', holdMs: 2500 },
    { prompt: 'What is in this image?' },
  ]),
};

const SURFACE_SEL = '[data-generative-ui-surface], .a2ui-surface';
const surfaceCount = (page: Page) =>
  page.evaluate((sel) => document.querySelectorAll(sel).length, SURFACE_SEL).catch(() => 0);

/** Send the prompt, wait for the run to end, then check that generated UI rendered. */
const genuiTake: PageActionHandler = async (page, config, _root, ctx) => {
  const input = page.locator('textarea:visible, [contenteditable="true"]:visible').first();
  await input.waitFor({ state: 'visible', timeout: 60000 });
  await sleep(2000);
  const before = await surfaceCount(page);
  const seenWarn: { text: string | null } = { text: null };
  page.on('console', (m) => {
    const text = m.text();
    if (seenWarn.text === null && /render_ui/.test(text) && /rendered nothing/.test(text)) seenWarn.text = text;
  });
  // The run is one streamed POST to the runtime (/api/copilotkit/agent/<id>/run); it finishes
  // when the agent run ends, whatever the agent sent.
  // core/run-watch.ts also reads the stream: RUN_FINISHED / RUN_ERROR end it even when the
  // connection stays open.
  const sentAt = Date.now();
  const runDone = runEnded(page, sentAt, 180000).then((e) => !!e);
  await glideClick(page, input);
  await sleep(300);
  await page.keyboard.type(config.prompt, { delay: 45 });
  await sleep(400);
  await page.keyboard.press('Enter');
  const appeared = waitForUiOrRunEnd(
    page,
    page.waitForFunction(
      ({ sel, n }) => document.querySelectorAll(sel).length > n,
      { sel: SURFACE_SEL, n: before },
      { timeout: 180000, polling: 500 },
    ),
    { timeoutMs: 180000, sinceT: sentAt },
  ).then((r) => (r.ui ? ('surface' as const) : null));
  const first = await Promise.race([
    appeared,
    runDone.then(() => 'done' as const),
    errorBanner(page).waitFor({ state: 'visible', timeout: 180000 }).then(() => 'error' as const).catch(() => null),
  ]);
  if (first === 'error') {
    mark('error');
    void checkpoint('error', 'run error details visible', bannerText(page));
    ctx.fail('The run failed with an error banner.');
    return;
  }
  // The run ended: give the UI time to finish rendering, as a person would wait.
  if (first !== 'surface') await Promise.race([appeared, sleep(10000)]);
  await sleep(first === 'surface' ? 6000 : 1500);
  const after = await surfaceCount(page);
  // An empty surface container is not a rendered surface. Count only surfaces that show something.
  // core surfaceContent() skips a surface whose outer box has no size (display: contents wrapper):
  // it called the rendered "Plan prices" chart card empty. Look inside instead: any
  // surface with visible text or a sized svg / button / img counts. Give it up to 15 s to paint.
  const shownNow = () =>
    page.evaluate((sel) => Array.from(document.querySelectorAll(sel)).filter((el) => {
      if (((el as HTMLElement).innerText || '').trim()) return true;
      return Array.from(el.querySelectorAll('svg, canvas, img, button, input')).some((m) => {
        const r = m.getBoundingClientRect();
        return r.width * r.height >= 100;
      });
    }).length, SURFACE_SEL).catch(() => 0);
  let shown = await shownNow();
  for (let i = 0; i < 15 && shown === 0 && after > before; i++) {
    await sleep(1000);
    shown = await shownNow();
  }
  const reply = await lastReply(page)();
  void checkpoint('reply', 'agent reply text', async () => reply);
  void checkpoint('surface', 'generative-UI surface rendered', async () =>
    after > before ? `${after - before} new surface(s)` : null,
  );
  if (after > before && shown > 0) {
    ctx.warn('A generative-UI surface rendered in this take.');
    await sleep(2500);
    return;
  }
  mark('error');
  const seen = seenWarn.text;
  ctx.fail(
    seen
      ? `Nothing rendered. Browser console: ${seen.slice(0, 220)}`
      : `Nothing rendered: no generative-UI component after the run finished (reply: ${JSON.stringify((reply ?? '').slice(0, 120))}).`,
  );
};

/** Send the prompt; the take passes once a generative-UI surface renders. */
export const runGenuiAction: PageActionHandler = genuiTake;
/**
 * Type the prompt and send it with Enter; resolves when the agent run's POST finishes.
 * Enter is ignored while the chat is still connecting to its runtime (the prompt stays in the
 * box), so it is pressed again, the way a person would, until the box clears.
 */
async function sendAndAwaitRun(page: Page, prompt: string, timeoutMs: number): Promise<boolean> {
  const input = page.locator('textarea:visible, [contenteditable="true"]:visible').first();
  await input.waitFor({ state: 'visible', timeout: 60000 });
  await sleep(2000);
  // Run end from core/run-watch.ts (stream events or the POST finishing); timeoutMs is the cap.
  const runDone = runEnded(page, Date.now(), timeoutMs).then((e) => !!e);
  await glideClick(page, input);
  await sleep(300);
  await page.keyboard.type(prompt, { delay: 45 });
  await sleep(400);
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Enter');
    await sleep(2500);
    const left = (await input.inputValue().catch(() => '')).trim();
    if (!left) break;
    await input.focus().catch(() => {});
    await sleep(1500);
  }
  return runDone;
}

/** Wait until the page text stops changing for `quietMs` (max `maxMs`). */
async function waitForQuiet(page: Page, quietMs: number, maxMs: number): Promise<void> {
  const start = Date.now();
  let last = '';
  let since = Date.now();
  while (Date.now() - start < maxMs) {
    const now = await page.evaluate(() => document.body.innerText).catch(() => '');
    if (now !== last) {
      last = now;
      since = Date.now();
    } else if (Date.now() - since >= quietMs) return;
    await sleep(1000);
  }
}
// #34: on 1.85.0 the renderer fails with "A2UI render error: Cannot read properties of undefined
// (reading 'map')"; older runs showed "Unable to display Card ...". Either one is
// the failure.
const UNABLE_RE = /Unable to display|A2UI render error/i;

/** Dynamic Schema A2UI: the generated surface must render without A2UI render errors. */
const a2uiDynamicTake: PageActionHandler = async (page, config, _root, ctx) => {
  const done = await sendAndAwaitRun(page, config.prompt, 180000);
  // The surface finishes rendering after the stream closes: wait until the chat stops changing.
  await waitForQuiet(page, 8000, 60000);
  const errs = page.getByText(UNABLE_RE);
  const n = await errs.count();
  const quotes: string[] = [];
  for (let i = 0; i < n && quotes.length < 4; i++) {
    const t = ((await errs.nth(i).innerText().catch(() => '')) || '').trim();
    if (t && !quotes.includes(t)) quotes.push(t.split('\n')[0]);
  }
  void checkpoint('run', 'agent run finished', async () => done);
  void checkpoint('surface', 'A2UI surface rendered', async () => {
    const s = await surfaceCount(page);
    return s > 0 ? `${s} surface(s)` : null;
  });
  void checkpoint('render', 'no A2UI render errors ("A2UI render error" / "Unable to display")', async () => (quotes.length ? quotes.join(' | ') : null), {
    ok: (seen) => !seen,
  });
  if (quotes.length) {
    mark('error');
    ctx.fail(`Generated components failed to render: ${quotes.join(' | ').slice(0, 300)}`);
    return;
  }
  if (!done) ctx.fail('The agent run never finished (3 min).');
  if ((await surfaceCount(page)) === 0) ctx.fail('No A2UI surface rendered after the run.');
  await sleep(3000);
};
export const runA2uiDynamicAction: PageActionHandler = a2uiDynamicTake;

/**
 * Open Generative UI (✅): the visualiser streams in for a minute or more ("Building ..." /
 * "Rendering bars ..." over a spinner), so the take must not stop on the first streamed
 * line. Wait for the whole agent run (its POST), then for the chat and the iframe to settle, so the
 * clip ends on the finished visualiser.
 */
const openGenUiTake: PageActionHandler = async (page, config, _root, ctx) => {
  const done = await sendAndAwaitRun(page, config.prompt, 300000);
  await waitForQuiet(page, 8000, 90000);
  const frame = page.locator('iframe').last();
  const hasFrame = await frame.isVisible().catch(() => false);
  if (hasFrame) {
    // The iframe paints its content after the HTML lands; give it time, then rest on it.
    await sleep(8000);
    await glideTo(page, frame, 2500);
    await idleNudge(page);
  }
  void checkpoint('run', 'agent run finished', async () => done);
  void checkpoint('surface', 'visualiser iframe rendered', async () => (hasFrame ? 'iframe visible' : null));
  void checkpoint('reply', 'agent reply rendered', lastReply(page));
  if (!done) ctx.fail('The agent run never finished (5 min).');
  else if (!hasFrame) ctx.fail('The run finished but no generated UI (iframe) is on screen.');
  await sleep(5000);
};
export const runOpenGenUiAction: PageActionHandler = openGenUiTake;

/**
 * Render agent state in your app (minor: the doc's provider names no agent; the harness copy adds agent="my_agent"). The route is
 * the harness copy with that one fix; the verbatim page stays in the repo. Sends the page config's prompt.
 */
export const runRenderingInAppAction: PageActionHandler = async (page, config, root, ctx) =>
  scripted([
    { waitText: 'Project launch', timeoutMs: 30000 },
    { prompt: config.prompt ?? 'Hi! What can you see?' },
  ])(page, config, root, ctx);
// ---------------------------------------------------------------------------------------------
// Threads pages (they need the Intelligence key).
// ---------------------------------------------------------------------------------------------
const DRAWER_ROW = 'copilotkit-threads-drawer li[role="option"][data-thread-id]';

/** Threads Drawer: chat once, the thread shows in the drawer, start a new one, reopen the old one. */
const threadsDrawerTake: PageActionHandler = async (page, config, root, ctx) => {
  const rowsBefore = await page.locator(DRAWER_ROW).count();
  await keyboardSend(page, config, root, ctx);
  const listed = await page
    .waitForFunction((n) => (document.querySelector('copilotkit-threads-drawer')?.shadowRoot
      ?.querySelectorAll('li[role="option"][data-thread-id]').length ?? 0) > n, rowsBefore, { timeout: 30000, polling: 500 })
    .then(async () => (await page.locator(DRAWER_ROW).count()) > rowsBefore)
    .catch(() => false);
  void checkpoint('thread', 'the new thread is listed in the drawer', async () => `${await page.locator(DRAWER_ROW).count()} row(s)`, {
    ok: () => listed,
  });
  if (!listed) {
    ctx.fail('The drawer did not list the new conversation.');
    return;
  }
  await sleep(4000); // the auto-generated thread name fills in
  const first = page.locator(DRAWER_ROW).first();
  await glideTo(page, first, 2000);
  mark('click', 'New Conversation');
  await glideClick(page, page.getByText('New Conversation', { exact: true }).first());
  const reset = await page.getByText('How can I help you today?').first()
    .waitFor({ state: 'visible', timeout: 15000 }).then(() => true).catch(() => false);
  void checkpoint('new', '"New Conversation" resets the chat', async () => reset);
  if (!reset) ctx.fail('"New Conversation" did not reset the chat.');
  await sleep(2500);
  mark('click', 'reopen thread');
  await glideClick(page, page.locator(DRAWER_ROW).first());
  const replayed = await page.getByText(config.prompt, { exact: false }).first()
    .waitFor({ state: 'visible', timeout: 20000 }).then(() => true).catch(() => false);
  void checkpoint('replay', 'selecting the thread replays its history', () => probeText(page.getByText(config.prompt, { exact: false })));
  if (!replayed) ctx.fail('Selecting the thread did not replay its conversation.');
  await sleep(4000);
};
export const runThreadsDrawerAction: PageActionHandler = threadsDrawerTake;

/** Headless Threads: chat once, the sidebar built with useThreads must list the thread. */
const headlessThreadsTake: PageActionHandler = async (page, config, root, ctx) => {
  await keyboardSend(page, config, root, ctx);
  // Threads appear in the sidebar as "<name>" + Rename / Archive buttons (the doc's ThreadSidebar).
  const rename = page.getByRole('button', { name: 'Rename' });
  const listed = await rename.first().waitFor({ state: 'visible', timeout: 30000 }).then(() => true).catch(() => false);
  void checkpoint('thread', 'the sidebar lists the thread (Rename / Archive row)', async () => `${await rename.count()} row(s)`, {
    ok: () => listed,
  });
  if (listed) {
    await glideTo(page, rename.first(), 3000);
    await sleep(3000);
    return;
  }
  // Reload, as a person would, to check the list is not just late.
  mark('demo', 'reload');
  await page.reload({ waitUntil: 'load' }).catch(() => {});
  await ensureOverlays(page, 'chrome').catch(() => {});
  await sleep(8000);
  const after = await rename.count();
  void checkpoint('thread-reload', 'after a reload the sidebar lists the thread', async () => `${after} row(s)`, { ok: () => after > 0 });
  if (after === 0) {
    ctx.fail('The chat replied, but the useThreads sidebar lists no threads .');
  }
  await sleep(3000);
};
export const runHeadlessThreadsAction: PageActionHandler = headlessThreadsTake;
/** Shared state streaming (Python): the agent writes into the Document pane, not the chat. Wait for the pane text. */
export const runDocumentStreamAction: PageActionHandler = async (page, config, _root, ctx) => {
  const pane = page.locator('main').first();
  await pane.waitFor({ state: 'visible', timeout: 60000 });
  const before = ((await pane.innerText().catch(() => '')) || '').length;
  await sendPrompt(page, config.prompt, { timeoutMs: 15000 });
  mark('action');
  let last = before, stable = 0;
  for (let i = 0; i < 90 && stable < 4; i++) {
    await sleep(1000);
    const n = ((await pane.innerText().catch(() => '')) || '').length;
    stable = n > before + 60 && n === last ? stable + 1 : 0;
    last = n;
  }
  void checkpoint('document', 'Document pane filled by the streamed state', () => pane.innerText().catch(() => ''));
  if (last <= before + 60) ctx.fail('The Document pane never filled (no streamed state).');
  await sleep(2500);
};

/** Programmatic control: click the page's "Run agent" button, wait for the agent's reply. */
export const runAgentTriggerAction: PageActionHandler = async (page, _config, _root, ctx) => {
  const btn = page.getByRole('button', { name: 'Run agent' }).first();
  await btn.waitFor({ state: 'visible', timeout: 60000 });
  await sleep(2000);
  mark('click');
  const before = await (await import('../core/actions')).getAssistantMessageCount(page);
  await glideClick(page, btn);
  const ok = await waitForAgentResponseCompletion(page, 2500, before).then(() => true).catch(() => false);
  void checkpoint('reply', 'agent reply after Run agent', lastReply(page));
  if (!ok) ctx.fail('No agent reply after clicking "Run agent".');
  await sleep(2500);
};

/**
 * Voice: the demo uses the real mic. The take's browser plays `fakeMicWav` (pages config) as its
 * microphone (Chromium fake-media flags); click Transcribe, let the prompt play, click Finish, the
 * runtime's transcription service fills the composer, then send it and wait for the reply.
 */
export const runVoiceMicAction: PageActionHandler = async (page, _config, _root, ctx) => {
  const startBtn = page.locator('button[aria-label="Transcribe"]').first();
  const finishBtn = page.locator('button[aria-label="Finish"]').first();
  const input = page.locator('[data-testid="copilot-chat-textarea"], textarea').first();
  const assistant = SELECTORS.assistantMessage;
  if (!(await startBtn.waitFor({ state: 'visible', timeout: 30000 }).then(() => true, () => false))) {
    mark('error', 'no mic button in the composer');
    ctx.fail('No mic (Transcribe) button in the composer: the runtime does not report audioFileTranscriptionEnabled.');
    return;
  }
  const msgCount = await page.locator(assistant).count();
  await glideClick(page, startBtn);
  mark('action', 'mic on: speaking the prompt');
  await finishBtn.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  await sleep(4000); // the wav: 0.3 s lead-in, ~2 s of speech, then silence
  await glideClick(page, finishBtn);
  mark('action', 'mic off: transcribing');
  let text = '';
  const until = Date.now() + 45000;
  while (Date.now() < until && !text) {
    text = (await input.inputValue().catch(() => '')).trim();
    if (!text) await sleep(500);
  }
  console.log(`   🎙️ Transcribed: "${text}"`);
  if (!text) {
    mark('error', 'transcription left the composer empty');
    ctx.fail('Nothing was transcribed into the composer.');
    return;
  }
  await glideTo(page, input, 1500);
  await glideClick(page, page.locator(SELECTORS.chatSubmit).first());
  await waitForAgentResponseCompletion(page, 3000, msgCount, undefined, {
    startTimeoutMs: ctx.timeouts.replyStartMs,
    streamTimeoutMs: ctx.timeouts.replyStreamMs,
  }).catch((e) => ctx.warn(`Reply did not complete cleanly: ${String(e).slice(0, 160)}`));
  const reply = (await page.locator(assistant).last().innerText().catch(() => '')).trim();
  console.log(`   💬 Reply: "${reply.slice(0, 200)}"`);
  if (!reply) ctx.fail(`No reply to the transcribed prompt "${text}".`);
  await glideTo(page, page.locator(assistant).last(), 2500);
};
