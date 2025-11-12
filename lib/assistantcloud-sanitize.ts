/**
 * AssistantCloud 请求标准化与清理
 * - 修复 runs/stream 请求中 messages 的结构不符合云端校验的问题
 * - 支持将 parts 规范化为 content，并为缺少 type 的项补齐 'text' 或 'tool-call'
 * - 仅拦截 AssistantCloud 的 /v1/runs/stream POST 请求
 */

type AnyRecord = Record<string, any>;

type ContentItem =
  | { type: 'text'; text: string }
  | { type: 'tool-call'; toolName: string; toolCallId: string; args?: unknown }
  | AnyRecord;

type CloudMessage = {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content?: ContentItem[] | string;
  parts?: AnyRecord[]; // Assistant UI 某些版本可能使用 parts
  [k: string]: unknown;
};

function isRunsStream(url: string): boolean {
  try {
    const u = new URL(url, (globalThis as any)?.location?.origin);
    return u.pathname.endsWith('/v1/runs/stream');
  } catch {
    return url.includes('/v1/runs/stream');
  }
}

function normalizePartToContentItem(part: AnyRecord): ContentItem | null {
  if (!part || typeof part !== 'object') return null;
  // 缺省 type 但有 text -> 视为 text
  if (!part.type && typeof part.text === 'string') {
    return { type: 'text', text: part.text };
  }
  // 标准 text
  if (part.type === 'text' && typeof part.text === 'string') {
    return { type: 'text', text: part.text };
  }
  // 工具调用
  if (
    (part.type === 'tool-call' || (!part.type && part.toolCallId && part.toolName)) &&
    typeof part.toolName === 'string' &&
    typeof part.toolCallId === 'string'
  ) {
    return {
      type: 'tool-call',
      toolName: part.toolName,
      toolCallId: part.toolCallId,
      args: part.args,
    };
  }
  return null;
}

function normalizeMessage(msg: CloudMessage): CloudMessage {
  // 将 parts 规范化为 content（数组）
  let content: ContentItem[] | string | undefined = msg.content;

  if (Array.isArray(msg.parts) && (!content || Array.isArray(content))) {
    const fromParts = msg.parts
      .map((p) => normalizePartToContentItem(p))
      .filter(Boolean) as ContentItem[];
    content = Array.isArray(content) ? [...fromParts, ...(content as ContentItem[])] : fromParts;
  }

  if (Array.isArray(content)) {
    const normalized = content
      .map((c: AnyRecord) => normalizePartToContentItem(c))
      .filter(Boolean) as ContentItem[];
    return { ...msg, content: normalized };
  }

  // 字符串或空直接返回
  return { ...msg, content };
}

function normalizeMessages(messages: unknown): unknown {
  if (!Array.isArray(messages)) return messages;
  let normalized: CloudMessage[] = [];
  for (const m of messages as CloudMessage[]) {
    if (!m || typeof m !== 'object') {
      normalized.push(m as any);
      continue;
    }
    normalized.push(normalizeMessage(m));
  }
  // 过滤掉 content 为空数组的 assistant 消息，避免触发云端校验
  normalized = normalized.filter((m) => !(m.role === 'assistant' && Array.isArray(m.content) && m.content.length === 0));
  return normalized;
}

function cloneHeaders(input: HeadersInit | undefined): Headers {
  const headers = new Headers(input as any);
  headers.delete('content-length');
  return headers;
}

let installed = false;

export function installAssistantCloudSanitizer() {
  if (installed || typeof window === 'undefined' || typeof window.fetch !== 'function') return;
  installed = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === 'string' ? input : (input as any)?.url ?? String(input);
    const method = (init?.method || (input as Request)?.method || 'GET').toUpperCase();

    if (method === 'POST' && isRunsStream(url)) {
      try {
        // 抽取 body 文本
        let bodyText = '';
        if (typeof init?.body === 'string') {
          bodyText = init.body;
        } else if (input instanceof Request) {
          bodyText = await input.clone().text();
        }
        if (bodyText) {
          const json = JSON.parse(bodyText);
          if (json && typeof json === 'object' && Array.isArray(json.messages)) {
            json.messages = normalizeMessages(json.messages);
            const newInit: RequestInit = {
              ...init,
              method,
              headers: cloneHeaders(init?.headers),
              body: JSON.stringify(json),
            };
            return originalFetch(input, newInit);
          }
        }
      } catch {
        // 解析失败则不拦截
      }
    }

    return originalFetch(input, init);
  };
}

if (typeof window !== 'undefined') {
  try {
    installAssistantCloudSanitizer();
  } catch {
    // ignore
  }
}


