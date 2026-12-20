import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('./public/panel.html', import.meta.url), 'utf8');
const resourceUri = 'ui://xueqimo/study-panel';
const resourceMime = 'text/html;profile=mcp-app';
const version = '0.1.0';

const text = (value) => String(value ?? '').trim();
const clipped = (value, limit) => text(value).slice(0, limit);
const reply = (id, result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
const fail = (id, code, message) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n');
const toolResult = (kind, data) => ({
  content: [{ type: 'text', text: kind === 'answer' ? data.answer : kind === 'error' ? data.message : '学习面板已更新。' }],
  structuredContent: { kind, ...data },
  ...(kind === 'error' ? { isError: true } : {}),
});

const outlineItem = { type: 'object', properties: { id: { type: 'string' }, title: { type: 'string' }, page: { type: 'string' }, parentId: { type: 'string' } }, required: ['id', 'title'] };
const conceptItem = { type: 'object', properties: { id: { type: 'string' }, label: { type: 'string' }, summary: { type: 'string' } }, required: ['id', 'label'] };
const edgeItem = { type: 'object', properties: { from: { type: 'string' }, to: { type: 'string' }, label: { type: 'string' } }, required: ['from', 'to'] };
const ui = { resourceUri };

const tools = [
  {
    name: 'open_study_panel', title: '打开学七馍学习面板',
    description: '手动打开当前会话的学习面板。用户可以在会话侧边栏关闭或重新打开它。',
    inputSchema: { type: 'object', properties: {} },
    _meta: { ui, 'openai/ui': { entrypoints: [{ type: 'thread' }] } },
  },
  {
    name: 'sync_learning_map', title: '同步讲义目录与概念关系',
    description: '在阅读讲义并核实内容后，将真实目录、当前段落、概念及关系发送给学七馍侧栏。不要猜测页码。用户在主聊天请求打开或更新面板时使用。',
    inputSchema: { type: 'object', properties: {
      title: { type: 'string' }, currentId: { type: 'string' }, sourceNotes: { type: 'string' },
      outline: { type: 'array', items: outlineItem },
      concepts: { type: 'array', items: conceptItem },
      edges: { type: 'array', items: edgeItem },
    }, required: ['title', 'outline', 'concepts', 'edges'] },
    _meta: { ui },
  },
  {
    name: 'ask_study_question', title: '在侧栏独立答疑',
    description: '由学习面板调用，依据传入的讲义目录、概念关系和摘录回答局部疑问；不向主聊天发送消息。',
    inputSchema: { type: 'object', properties: {
      question: { type: 'string', minLength: 1 }, title: { type: 'string' }, current: { type: 'string' },
      sourceNotes: { type: 'string' }, outline: { type: 'array', items: outlineItem },
      concepts: { type: 'array', items: conceptItem }, edges: { type: 'array', items: edgeItem },
      history: { type: 'array', items: { type: 'object', properties: { question: { type: 'string' }, answer: { type: 'string' } } } },
    }, required: ['question'] },
    _meta: { ui: { ...ui, visibility: ['app'] } },
  },
];

function cleanLesson(value) {
  const unique = (items, labelKey, limit) => Array.isArray(items) ? items.slice(0, limit).map((item) => ({
    id: clipped(item?.id, 80), [labelKey]: clipped(item?.[labelKey], 150),
    ...(labelKey === 'title' ? { page: clipped(item?.page, 24), parentId: clipped(item?.parentId, 80) } : { summary: clipped(item?.summary, 400) }),
  })).filter((item) => item.id && item[labelKey]) : [];
  const outline = unique(value.outline, 'title', 80);
  const concepts = unique(value.concepts, 'label', 60);
  const ids = new Set(concepts.map((item) => item.id));
  const edges = Array.isArray(value.edges) ? value.edges.slice(0, 100).map((e) => ({ from: clipped(e?.from, 80), to: clipped(e?.to, 80), label: clipped(e?.label, 60) })).filter((e) => ids.has(e.from) && ids.has(e.to) && e.from !== e.to) : [];
  return { title: clipped(value.title, 120), currentId: clipped(value.currentId, 80), sourceNotes: clipped(value.sourceNotes, 10000), outline, concepts, edges };
}

async function answerQuestion(args) {
  const question = clipped(args.question, 2000);
  if (!question) return toolResult('error', { message: '请先输入问题。' });
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return toolResult('error', { message: '本地插件尚未配置 OPENAI_API_KEY。侧栏目录与概念图仍可使用。' });

  const lesson = cleanLesson(args);
  const context = {
    title: lesson.title, current: clipped(args.current, 150), sourceNotes: lesson.sourceNotes,
    outline: lesson.outline.map(({ title, page }) => ({ title, page })),
    concepts: lesson.concepts.map(({ label, summary }) => ({ label, summary })), edges: lesson.edges,
  };
  const history = Array.isArray(args.history) ? args.history.slice(-5).map((h) => ({ question: clipped(h.question, 500), answer: clipped(h.answer, 1200) })) : [];
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST', signal: AbortSignal.timeout(60000),
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-6.1-terra', store: false,
        instructions: '你是学七馍侧栏中的独立答疑助手。回答当前局部问题，先直说关键思路，再补足必要推导。只根据提供的讲义摘录确认具体页码和原文；若上下文不够，明确需要哪段材料。不要假装看到了主聊天或完整 PDF。用中文，简洁而具体。',
        input: `当前学习信息：${JSON.stringify(context)}\n最近侧栏问答：${JSON.stringify(history)}\n问题：${question}`,
        max_output_tokens: 1200,
      }),
    });
    if (!response.ok) {
      const detail = await response.text();
      return toolResult('error', { message: `模型请求失败（HTTP ${response.status}）。请检查本地 API 凭证和模型配置。`, detail: detail.slice(0, 400) });
    }
    const body = await response.json();
    const answer = (body.output_text || body.output?.flatMap((item) => item.content || []).filter((part) => part.type === 'output_text').map((part) => part.text).join('\n') || '').trim();
    return answer ? toolResult('answer', { answer }) : toolResult('error', { message: '模型没有返回可显示的文字，请重试。' });
  } catch (error) {
    return toolResult('error', { message: `模型请求未完成：${error?.name === 'TimeoutError' ? '超时' : '网络连接失败'}。` });
  }
}

async function handle(message) {
  const { id, method, params = {} } = message;
  if (id === undefined) return;
  if (method === 'initialize') return reply(id, {
    protocolVersion: params.protocolVersion || '2025-11-25',
    capabilities: { tools: { listChanged: false }, resources: { listChanged: false } },
    serverInfo: { name: 'xueqimo-study-panel', version },
  });
  if (method === 'ping') return reply(id, {});
  if (method === 'tools/list') return reply(id, { tools });
  if (method === 'resources/list') return reply(id, { resources: [{ uri: resourceUri, name: '学七馍学习面板', mimeType: resourceMime }] });
  if (method === 'resources/read') return params.uri === resourceUri
    ? reply(id, { contents: [{ uri: resourceUri, mimeType: resourceMime, text: html }] })
    : fail(id, -32602, 'Unknown resource');
  if (method === 'tools/call') {
    const name = params.name;
    const args = params.arguments || {};
    if (name === 'open_study_panel') return reply(id, toolResult('opened', { title: '学七馍学习面板' }));
    if (name === 'sync_learning_map') return reply(id, toolResult('sync', { lesson: cleanLesson(args) }));
    if (name === 'ask_study_question') return reply(id, await answerQuestion(args));
    return fail(id, -32602, 'Unknown tool');
  }
  fail(id, -32601, 'Method not found');
}

let buffer = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  let newline;
  while ((newline = buffer.indexOf('\n')) !== -1) {
    const line = buffer.slice(0, newline).trim();
    buffer = buffer.slice(newline + 1);
    if (!line) continue;
    try { Promise.resolve(handle(JSON.parse(line))).catch((error) => console.error(error)); }
    catch (error) { console.error('Invalid MCP message:', error); }
  }
});
