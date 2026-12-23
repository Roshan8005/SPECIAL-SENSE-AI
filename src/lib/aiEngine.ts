import {
  Attachment,
  ChatMessage,
  MemoryItem,
  ProviderSettings,
  ReasoningMode,
} from '../types/ai';

export interface ConnectionTestResult {
  ok: boolean;
  message: string;
  models?: string[];
}

export function normalizeOpenAIBaseUrl(raw: string): string {
  let url = raw.trim().replace(/\/+$/, '');
  url = url.replace(/\/chat\/completions$/i, '').replace(/\/models$/i, '');
  return url.replace(/\/+$/, '');
}

export function isProviderConfigured(settings: ProviderSettings): boolean {
  if (settings.provider === 'ollama') {
    return Boolean(settings.ollamaUrl.trim() && settings.ollamaModel.trim());
  }
  if (settings.provider === 'openai-compatible') {
    return Boolean(
      normalizeOpenAIBaseUrl(settings.openaiBaseUrl) &&
        settings.openaiApiKey.trim() &&
        settings.openaiModel.trim()
    );
  }
  if (settings.provider === 'gemini') {
    return Boolean(settings.geminiApiKey.trim() && settings.geminiModel.trim());
  }
  return false;
}

export function getProviderDisplayLabel(settings: ProviderSettings): string {
  if (!isProviderConfigured(settings)) {
    return settings.provider === 'preview' ? 'Demo Preview (Offline)' : 'No Model Connected';
  }
  switch (settings.provider) {
    case 'ollama':
      return `Live: ${settings.ollamaModel.trim()}`;
    case 'openai-compatible':
      return `Live: ${settings.openaiModel.trim()}`;
    case 'gemini':
      return `Live: ${settings.geminiModel.trim()}`;
    default:
      return 'Demo Preview (Offline)';
  }
}

export function buildSystemPrompt(
  basePrompt: string,
  mode: ReasoningMode,
  memories: MemoryItem[]
): string {
  const parts: string[] = [
    basePrompt.trim() ||
      'You are Special Sense AI, a helpful, accurate, and privacy-respecting AI assistant. Answer naturally, directly, and clearly.',
  ];

  if (mode === 'manas') {
    parts.push(
      [
        'Reasoning Mode — Manas (Deep Perception):',
        'Carefully examine all details in the prompt and any attached files, code, or images before answering.',
        'When analyzing code, data, documents, or images, clearly structure your key observations, findings, and practical next steps.',
      ].join(' ')
    );
  } else if (mode === 'buddhi') {
    parts.push(
      [
        'Reasoning Mode — Buddhi-Gate (Verification & Grounding):',
        'Before giving your final answer, explicitly check your assumptions, note any edge cases, counterarguments, or uncertainty, and then provide a clear, well-grounded conclusion.',
      ].join(' ')
    );
  } else if (mode === 'chitta') {
    parts.push(
      [
        'Reasoning Mode — Chitta-Store (Curriculum & Memory Synthesis):',
        'Ground your response in the user’s saved Chitta-Store memories and Master Syllabus progress.',
        'Connect concepts to prior learned stages and end with a concise mastery check.',
      ].join(' ')
    );
  }

  const activeMemories = memories.filter((m) => m.enabled && m.content.trim());
  if (activeMemories.length > 0) {
    parts.push(
      [
        'Chitta-Store (User Local Context):',
        ...activeMemories.map((m) => `- ${m.title}: ${m.content}`),
      ].join('\n')
    );
  }

  return parts.join('\n\n');
}

/**
 * Filters out preview/demo messages, error placeholders, and empty messages,
 * and ensures strictly alternating user/assistant turns for real LLM APIs.
 */
export function filterHistoryForProvider(history: ChatMessage[]): ChatMessage[] {
  const valid = history.filter(
    (m) =>
      !m.isPreview &&
      !m.error &&
      (m.content.trim().length > 0 || (m.attachments && m.attachments.length > 0))
  );

  const normalized: ChatMessage[] = [];
  for (const msg of valid) {
    if (normalized.length === 0 && msg.role === 'assistant') {
      continue;
    }
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === msg.role) {
      normalized[normalized.length - 1] = msg;
    } else {
      normalized.push(msg);
    }
  }
  return normalized;
}

function formatMessageTextWithAttachments(msg: ChatMessage): string {
  const textAttachments = (msg.attachments ?? []).filter((a) => a.type === 'text');
  if (textAttachments.length === 0) return msg.content;
  const blocks = textAttachments.map(
    (a) => `\n\n[Attached File: ${a.name}]\n\`\`\`\n${a.content.slice(0, 24000)}\n\`\`\``
  );
  return `${msg.content}${blocks.join('')}`;
}

async function extractApiErrorMessage(res: Response): Promise<string> {
  const raw = await res.text().catch(() => '');
  if (!raw) return `HTTP ${res.status} ${res.statusText}`.trim();
  try {
    const parsed = JSON.parse(raw) as {
      error?: { message?: string; code?: string | number } | string;
      message?: string;
    };
    if (typeof parsed.error === 'string') return `HTTP ${res.status}: ${parsed.error}`;
    if (parsed.error?.message) return `HTTP ${res.status}: ${parsed.error.message}`;
    if (parsed.message) return `HTTP ${res.status}: ${parsed.message}`;
  } catch {
    // Not JSON
  }
  return `HTTP ${res.status}: ${raw.slice(0, 300)}`;
}

function formatFriendlyError(err: unknown, provider: ProviderSettings['provider']): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('AbortError') || raw.includes('aborted')) {
    return 'Generation stopped.';
  }
  if (provider === 'ollama' && (raw.includes('Failed to fetch') || raw.includes('NetworkError'))) {
    return 'Could not reach Ollama at your configured URL. Start Ollama with `OLLAMA_ORIGINS="*" ollama serve` so the browser can connect.';
  }
  if (raw.includes('401') || raw.includes('403')) {
    return `${raw} — Check your API key in Settings.`;
  }
  if (raw.includes('404')) {
    return `${raw} — Check that the selected model name exists for this provider.`;
  }
  if (raw.includes('429')) {
    return `${raw} — Rate limit or quota reached; wait a moment or switch models in Settings.`;
  }
  return raw;
}

export async function testProviderConnection(
  settings: ProviderSettings
): Promise<ConnectionTestResult> {
  if (settings.provider === 'preview') {
    return {
      ok: true,
      message: 'Offline Demo Preview is selected. Connect Gemini, Groq, OpenRouter, OpenAI, or Ollama for real AI answers.',
    };
  }

  try {
    if (settings.provider === 'ollama') {
      const base = settings.ollamaUrl.trim().replace(/\/+$/, '');
      const res = await fetch(`${base}/api/tags`);
      if (!res.ok) {
        return { ok: false, message: await extractApiErrorMessage(res) };
      }
      const data = (await res.json()) as { models?: Array<{ name: string }> };
      const models = (data.models ?? []).map((m) => m.name);
      return {
        ok: true,
        models,
        message:
          models.length > 0
            ? `Connected to Ollama (${models.length} model${models.length === 1 ? '' : 's'} installed).`
            : 'Connected to Ollama, but no local models are installed yet (run `ollama pull llama3.2:3b`).',
      };
    }

    if (settings.provider === 'openai-compatible') {
      const base = normalizeOpenAIBaseUrl(settings.openaiBaseUrl);
      const res = await fetch(`${base}/models`, {
        headers: {
          Authorization: `Bearer ${settings.openaiApiKey.trim()}`,
        },
      });
      if (!res.ok) {
        return { ok: false, message: formatFriendlyError(await extractApiErrorMessage(res), settings.provider) };
      }
      const data = (await res.json()) as { data?: Array<{ id: string }> };
      const models = (data.data ?? []).map((m) => m.id).slice(0, 40);
      return {
        ok: true,
        models,
        message: `Connected (${models.length} models available).`,
      };
    }

    if (settings.provider === 'gemini') {
      const key = encodeURIComponent(settings.geminiApiKey.trim());
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`
      );
      if (!res.ok) {
        return { ok: false, message: formatFriendlyError(await extractApiErrorMessage(res), settings.provider) };
      }
      const data = (await res.json()) as {
        models?: Array<{ name: string; supportedGenerationMethods?: string[] }>;
      };
      const models = (data.models ?? [])
        .filter(
          (m) =>
            m.name.includes('gemini') &&
            (!m.supportedGenerationMethods ||
              m.supportedGenerationMethods.includes('generateContent'))
        )
        .map((m) => m.name.replace(/^models\//, ''))
        .slice(0, 25);
      return {
        ok: true,
        models,
        message: `Connected to Google Gemini (${models.length} chat-capable models available).`,
      };
    }

    return { ok: false, message: 'Unknown provider selected.' };
  } catch (err) {
    return {
      ok: false,
      message: formatFriendlyError(err, settings.provider),
    };
  }
}

export function parseOpenAISsePayload(data: string): string {
  if (!data || data === '[DONE]') return '';
  const parsed = JSON.parse(data) as {
    error?: { message?: string };
    choices?: Array<{ delta?: { content?: string }; message?: { content?: string } }>;
  };
  if (parsed.error?.message) {
    throw new Error(parsed.error.message);
  }
  return parsed.choices?.[0]?.delta?.content ?? parsed.choices?.[0]?.message?.content ?? '';
}

export function parseGeminiSsePayload(data: string): string {
  if (!data || data === '[DONE]') return '';
  const parsed = JSON.parse(data) as {
    error?: { message?: string };
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  if (parsed.error?.message) {
    throw new Error(parsed.error.message);
  }
  const parts = parsed.candidates?.[0]?.content?.parts ?? [];
  return parts.map((p) => p.text ?? '').join('');
}

export function parseOllamaNdjsonLine(line: string): string {
  const trimmed = line.trim();
  if (!trimmed) return '';
  const parsed = JSON.parse(trimmed) as {
    error?: string;
    message?: { content?: string };
    response?: string;
  };
  if (parsed.error) {
    throw new Error(parsed.error);
  }
  return parsed.message?.content ?? parsed.response ?? '';
}

export async function streamChatResponse(params: {
  settings: ProviderSettings;
  mode: ReasoningMode;
  memories: MemoryItem[];
  history: ChatMessage[];
  signal: AbortSignal;
  onToken: (chunk: string) => void;
}): Promise<void> {
  const { settings, mode, memories, history, signal, onToken } = params;
  const systemPrompt = buildSystemPrompt(settings.systemPrompt, mode, memories);
  const cleanHistory = filterHistoryForProvider(history);

  if (settings.provider === 'preview' || !isProviderConfigured(settings)) {
    await streamPreviewResponse({ mode, memories, history, signal, onToken });
    return;
  }

  try {
    if (settings.provider === 'ollama') {
      await streamOllama({ settings, systemPrompt, history: cleanHistory, signal, onToken });
      return;
    }
    if (settings.provider === 'openai-compatible') {
      await streamOpenAI({ settings, systemPrompt, history: cleanHistory, signal, onToken });
      return;
    }
    if (settings.provider === 'gemini') {
      await streamGemini({ settings, systemPrompt, history: cleanHistory, signal, onToken });
      return;
    }
  } catch (err) {
    if (signal.aborted) return;
    throw new Error(formatFriendlyError(err, settings.provider));
  }
}

async function streamPreviewResponse(params: {
  mode: ReasoningMode;
  memories: MemoryItem[];
  history: ChatMessage[];
  signal: AbortSignal;
  onToken: (chunk: string) => void;
}): Promise<void> {
  const { mode, memories, history, signal, onToken } = params;
  const lastUser = [...history].reverse().find((m) => m.role === 'user');
  const promptText = lastUser?.content.trim() || 'your prompt';
  const activeMemories = memories.filter((m) => m.enabled);
  const attachments = lastUser?.attachments ?? [];
  const singleLineSummary = promptText.replace(/\s+/g, ' ').trim();

  const sections: string[] = [
    '> **Offline Demo Preview** — No live AI model is connected yet. Connect a free **Google Gemini** key, **Groq** key, or local **Ollama** in Settings to receive real AI answers.',
    '',
  ];

  if (mode === 'manas') {
    sections.push(
      '### Manas (Perception Preview)',
      `- **Prompt summary:** ${singleLineSummary.slice(0, 120)}${singleLineSummary.length > 120 ? '…' : ''}`,
      `- **Attachments:** ${attachments.length > 0 ? attachments.map((a) => `${a.name} (${a.type})`).join(', ') : 'None'}`,
      `- **Chitta-Store memories:** ${activeMemories.length > 0 ? activeMemories.map((m) => m.title).join(', ') : 'None enabled'}`
    );
  } else if (mode === 'buddhi') {
    sections.push(
      '### Buddhi-Gate (Verification Preview)',
      '1. **Connection Status:** Offline demo (`provider = preview`).',
      '2. **Why this is a preview:** No live LLM API key or Ollama endpoint is configured yet.',
      `3. **Next Step:** Connect a free key in **Settings** to get a real verified answer for: ${singleLineSummary.slice(0, 80)}`
    );
  } else {
    sections.push(
      `Demo preview received: **${singleLineSummary.slice(0, 120)}${singleLineSummary.length > 120 ? '…' : ''}**`,
      '',
      'Connect **Google Gemini**, **Groq**, **OpenRouter**, **OpenAI**, or local **Ollama** in **Settings** for real ChatGPT/Gemini-grade answers.'
    );
  }

  const fullText = sections.join('\n');
  const words = fullText.split(/(\s+)/);
  for (const word of words) {
    if (signal.aborted) return;
    onToken(word);
    await new Promise((r) => setTimeout(r, 12));
  }
}

async function streamOllama(params: {
  settings: ProviderSettings;
  systemPrompt: string;
  history: ChatMessage[];
  signal: AbortSignal;
  onToken: (chunk: string) => void;
}): Promise<void> {
  const { settings, systemPrompt, history, signal, onToken } = params;
  const base = settings.ollamaUrl.trim().replace(/\/+$/, '');
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map((m) => {
      const images = (m.attachments ?? [])
        .filter((a) => a.type === 'image')
        .map((a) => a.content.replace(/^data:[^;]+;base64,/, ''));
      return {
        role: m.role,
        content: formatMessageTextWithAttachments(m),
        ...(images.length > 0 ? { images } : {}),
      };
    }),
  ];

  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: settings.ollamaModel.trim(),
      messages,
      stream: true,
      options: { temperature: settings.temperature },
    }),
    signal,
  });

  if (!res.ok || !res.body) {
    throw new Error(await extractApiErrorMessage(res));
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const token = parseOllamaNdjsonLine(line);
      if (token) onToken(token);
    }
  }
  if (buffer.trim()) {
    const token = parseOllamaNdjsonLine(buffer);
    if (token) onToken(token);
  }
}

async function streamOpenAI(params: {
  settings: ProviderSettings;
  systemPrompt: string;
  history: ChatMessage[];
  signal: AbortSignal;
  onToken: (chunk: string) => void;
}): Promise<void> {
  const { settings, systemPrompt, history, signal, onToken } = params;
  const base = normalizeOpenAIBaseUrl(settings.openaiBaseUrl);

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map((m) => {
      const images = (m.attachments ?? []).filter((a) => a.type === 'image');
      const text = formatMessageTextWithAttachments(m);
      if (images.length === 0 || m.role !== 'user') {
        return { role: m.role, content: text };
      }
      return {
        role: m.role,
        content: [
          { type: 'text', text },
          ...images.map((img) => ({
            type: 'image_url',
            image_url: { url: img.content },
          })),
        ],
      };
    }),
  ];

  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.openaiApiKey.trim()}`,
    },
    body: JSON.stringify({
      model: settings.openaiModel.trim(),
      messages,
      temperature: settings.temperature,
      stream: true,
    }),
    signal,
  });

  if (!res.ok || !res.body) {
    throw new Error(await extractApiErrorMessage(res));
  }

  await readSseStream(res.body, (data) => {
    const token = parseOpenAISsePayload(data);
    if (token) onToken(token);
  });
}

async function streamGemini(params: {
  settings: ProviderSettings;
  systemPrompt: string;
  history: ChatMessage[];
  signal: AbortSignal;
  onToken: (chunk: string) => void;
}): Promise<void> {
  const { settings, systemPrompt, history, signal, onToken } = params;
  const model = encodeURIComponent(settings.geminiModel.trim());
  const key = encodeURIComponent(settings.geminiApiKey.trim());

  const contents = history.map((m) => {
    const parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [{ text: formatMessageTextWithAttachments(m) }];

    for (const att of m.attachments ?? []) {
      if (att.type === 'image') {
        const base64 = att.content.replace(/^data:[^;]+;base64,/, '');
        parts.push({
          inlineData: {
            mimeType: att.mimeType || 'image/png',
            data: base64,
          },
        });
      }
    }

    return {
      role: m.role === 'assistant' ? 'model' : 'user',
      parts,
    };
  });

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${key}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: settings.temperature },
      }),
      signal,
    }
  );

  if (!res.ok || !res.body) {
    throw new Error(await extractApiErrorMessage(res));
  }

  await readSseStream(res.body, (data) => {
    const token = parseGeminiSsePayload(data);
    if (token) onToken(token);
  });
}

async function readSseStream(
  body: ReadableStream<Uint8Array>,
  onData: (data: string) => void
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let eventDataLines: string[] = [];

  const flushEvent = () => {
    if (eventDataLines.length > 0) {
      onData(eventDataLines.join('\n').trim());
      eventDataLines = [];
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line === '') {
        flushEvent();
      } else if (line.startsWith('data:')) {
        eventDataLines.push(line.slice(5).trimStart());
      }
    }
  }
  if (buffer.startsWith('data:')) {
    eventDataLines.push(buffer.slice(5).trimStart());
  }
  flushEvent();
}

export function buildAttachmentFromFile(file: File): Promise<Attachment> {
  return new Promise((resolve, reject) => {
    const isImage = file.type.startsWith('image/');
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.onload = () => {
      resolve({
        id: crypto.randomUUID(),
        name: file.name,
        type: isImage ? 'image' : 'text',
        mimeType: file.type || (isImage ? 'image/png' : 'text/plain'),
        size: file.size,
        content: String(reader.result ?? ''),
      });
    };
    if (isImage) {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
  });
}
