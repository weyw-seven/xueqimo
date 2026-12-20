const resourceUri = 'ui://xueqimo/study-panel';
const resourceMime = 'text/html;profile=mcp-app';
const version = '0.3.0';
const clip = (value, limit) => String(value ?? '').trim().slice(0, limit);

const outlineItem = { type: 'object', properties: { id: { type: 'string' }, title: { type: 'string' }, page: { type: 'string' }, parentId: { type: 'string' } }, required: ['id', 'title'] };
const conceptItem = { type: 'object', properties: { id: { type: 'string' }, label: { type: 'string' }, summary: { type: 'string' } }, required: ['id', 'label'] };
const edgeItem = { type: 'object', properties: { from: { type: 'string' }, to: { type: 'string' }, label: { type: 'string' } }, required: ['from', 'to'] };

const tools = [
  {
    name: 'open_study_panel', title: '打开学七馍学习面板',
    description: '在当前普通 ChatGPT 会话的右侧面板打开学习目录、概念关系和提问框。用户也可以通过会话内容标签手动打开。',
    inputSchema: { type: 'object', properties: {} },
    _meta: { ui: { resourceUri }, 'openai/ui': { entrypoints: [{ type: 'thread' }] } },
  },
  {
    name: 'sync_learning_map', title: '同步讲义目录与概念关系',
    description: '阅读讲义并核对后，将目录、当前小节、概念及关系同步到右侧面板。不要猜测页码。',
    inputSchema: { type: 'object', properties: {
      title: { type: 'string' }, currentId: { type: 'string' }, sourceNotes: { type: 'string' },
      outline: { type: 'array', items: outlineItem }, concepts: { type: 'array', items: conceptItem }, edges: { type: 'array', items: edgeItem },
    }, required: ['title', 'outline', 'concepts', 'edges'] },
    _meta: { ui: { resourceUri } },
  },
  {
    name: 'ask_study_question', title: '在面板中独立答疑',
    description: '面板内部调用，回答局部学习问题。答案只显示在面板，不发送到主聊天。',
    inputSchema: { type: 'object', properties: {
      question: { type: 'string', minLength: 1 }, title: { type: 'string' }, current: { type: 'string' }, sourceNotes: { type: 'string' },
      outline: { type: 'array', items: outlineItem }, concepts: { type: 'array', items: conceptItem }, edges: { type: 'array', items: edgeItem },
      history: { type: 'array', items: { type: 'object', properties: { question: { type: 'string' }, answer: { type: 'string' } } } },
    }, required: ['question'] },
    _meta: { ui: { resourceUri, visibility: ['app'] } },
  },
];

function cleanLesson(value = {}) {
  const list = (items, labelKey, limit) => Array.isArray(items) ? items.slice(0, limit).map((item) => ({
    id: clip(item?.id, 80), [labelKey]: clip(item?.[labelKey], 150),
    ...(labelKey === 'title' ? { page: clip(item?.page, 24), parentId: clip(item?.parentId, 80) } : { summary: clip(item?.summary, 400) }),
  })).filter((item) => item.id && item[labelKey]) : [];
  const outline = list(value.outline, 'title', 80);
  const concepts = list(value.concepts, 'label', 60);
  const ids = new Set(concepts.map((item) => item.id));
  const edges = Array.isArray(value.edges) ? value.edges.slice(0, 100).map((edge) => ({ from: clip(edge?.from, 80), to: clip(edge?.to, 80), label: clip(edge?.label, 60) })).filter((edge) => ids.has(edge.from) && ids.has(edge.to) && edge.from !== edge.to) : [];
  return { title: clip(value.title, 120), currentId: clip(value.currentId, 80), sourceNotes: clip(value.sourceNotes, 10000), outline, concepts, edges };
}

function toolResult(kind, data) {
  return {
    content: [{ type: 'text', text: kind === 'answer' ? data.answer : kind === 'error' ? data.message : '学习面板已更新。' }],
    structuredContent: { kind, ...data },
    ...(kind === 'error' ? { isError: true } : {}),
  };
}

async function answerQuestion(args, env) {
  const question = clip(args.question, 2000);
  if (!question) return toolResult('error', { message: '请先输入问题。' });
  if (!env.OPENAI_API_KEY) return toolResult('error', { message: '侧栏答疑尚未配置站点的 OPENAI_API_KEY。目录和概念图可以照常使用。' });
  const lesson = cleanLesson(args);
  const context = {
    title: lesson.title, current: clip(args.current, 150), sourceNotes: lesson.sourceNotes,
    outline: lesson.outline.map(({ title, page }) => ({ title, page })),
    concepts: lesson.concepts.map(({ label, summary }) => ({ label, summary })), edges: lesson.edges,
  };
  const history = Array.isArray(args.history) ? args.history.slice(-5).map((item) => ({ question: clip(item.question, 500), answer: clip(item.answer, 1200) })) : [];
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST', signal: AbortSignal.timeout(60000),
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: env.OPENAI_MODEL || 'gpt-6.1-terra', store: false, max_output_tokens: 1200,
        instructions: '你是学七馍侧栏中的独立答疑助手。回答当前局部问题，先说关键思路，再补必要推导。只根据提供的摘录确认页码和原文。上下文不够时说清缺哪段材料。不要假装看到了主聊天或完整 PDF。用中文，简洁而具体。',
        input: `当前学习信息：${JSON.stringify(context)}\n最近侧栏问答：${JSON.stringify(history)}\n问题：${question}`,
      }),
    });
    if (!response.ok) return toolResult('error', { message: `模型请求失败（HTTP ${response.status}）。请检查站点的模型与密钥配置。` });
    const body = await response.json();
    const answer = (body.output_text || body.output?.flatMap((item) => item.content || []).filter((item) => item.type === 'output_text').map((item) => item.text).join('\n') || '').trim();
    return answer ? toolResult('answer', { answer }) : toolResult('error', { message: '模型没有返回可显示的文字。' });
  } catch (error) {
    return toolResult('error', { message: `模型请求未完成：${error?.name === 'TimeoutError' ? '超时' : '网络连接失败'}。` });
  }
}

const jsonResponse = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const result = (id, value) => ({ jsonrpc: '2.0', id, result: value });
const error = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

async function handleMcp(message, env) {
  const { id, method, params = {} } = message;
  if (id === undefined) return null;
  if (method === 'server/discover') return result(id, { supportedVersions: ['2026-07-28'], capabilities: { tools: {} } });
  if (method === 'initialize') return result(id, { protocolVersion: params.protocolVersion || '2025-11-25', capabilities: { tools: {}, resources: {} }, serverInfo: { name: 'xueqimo', version } });
  if (method === 'ping') return result(id, {});
  if (method === 'tools/list') return result(id, { tools });
  if (method === 'resources/list') return result(id, { resources: [{ uri: resourceUri, name: '学七馍学习面板', mimeType: resourceMime }] });
  if (method === 'resources/read') return params.uri === resourceUri
    ? result(id, { contents: [{ uri: resourceUri, mimeType: resourceMime, text: panelHtml, _meta: { 'openai/ui': { availableDisplayModes: ['fullscreen'] } } }] })
    : error(id, -32602, 'Unknown resource');
  if (method === 'tools/call') {
    const args = params.arguments || {};
    if (params.name === 'open_study_panel') return result(id, toolResult('opened', { title: '学七馍学习面板' }));
    if (params.name === 'sync_learning_map') return result(id, toolResult('sync', { lesson: cleanLesson(args) }));
    if (params.name === 'ask_study_question') return result(id, await answerQuestion(args, env));
    return error(id, -32602, 'Unknown tool');
  }
  return error(id, -32601, 'Method not found');
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (request.method === 'GET' && path === '/') return new Response(panelHtml, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
    if (request.method !== 'POST' || path !== '/mcp') return new Response('Not found', { status: 404 });
    let message;
    try { message = await request.json(); } catch { return jsonResponse(error(null, -32700, 'Invalid JSON'), 400); }
    if (!message || typeof message.method !== 'string') return jsonResponse(error(message?.id ?? null, -32600, 'Invalid request'), 400);
    const response = await handleMcp(message, env);
    return response ? jsonResponse(response) : new Response(null, { status: 202 });
  },
};
