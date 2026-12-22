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

export function isProviderConfigured(settings: ProviderSettings): boolean {
  if (settings.provider === 'ollama') {
    return Boolean(settings.ollamaUrl.trim() && settings.ollamaModel.trim());
  }
  if (settings.provider === 'openai-compatible') {
    return Boolean(
      settings.openaiBaseUrl.trim() &&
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
  switch (settings.provider) {
    case 'ollama':
      return `Ollama · ${settings.ollamaModel || 'local'}`;
    case 'openai-compatible':
      return `OpenAI-Compatible · ${settings.openaiModel || 'model'}`;
    case 'gemini':
      return `Gemini · ${settings.geminiModel || 'model'}`;
    default:
      return 'UI Preview Mode (Offline)';
  }
}

export function buildSystemPrompt(
  basePrompt: string,
  mode: ReasoningMode,
  memories: MemoryItem[]
): string {
  const parts: string[] = [basePrompt.trim()];

  if (mode === 'manas') {
    parts.push(
      [
        '### Reasoning Mode: Manas (Structured Perception)',
        'Before answering, carefully inspect any pasted text, code, data, or attached files/images.',
        'Organize your response with:',
        '1. **Key Observations** (what is present, structure, and important details)',
        '2. **Analysis & Findings**',
        '3. **Actionable Next Steps**',
      ].join('\n')
    );
  } else if (mode === 'buddhi') {
    parts.push(
      [
        '### Reasoning Mode: Buddhi-Gate (Verification & Grounding)',
        'Apply a rigorous check-your-work pass before giving your final answer. Structure your response with:',
        '1. **Assumptions & Scope** (explicitly state what is known vs. assumed)',
        '2. **Counterarguments & Risks** (edge cases, potential flaws, or failure modes)',
        '3. **Safety & Accuracy Check** (note any uncertainty or missing verification)',
        '4. **Grounded Final Answer**',
      ].join('\n')
    );
  }

  const activeMemories = memories.filter((m) => m.enabled && m.content.trim());
  if (activeMemories.length > 0) {
    parts.push(
      [
        '### Chitta-Store (User Local Memory Context)',
        'The user has enabled the following persistent local context:',
        ...activeMemories.map((m) => `- **${m.title}:** ${m.content}`),
      ].join('\n')
    );
  }

  return parts.join('\n\n');
}

function formatMessageTextWithAttachments(msg: ChatMessage): string {
  const textAttachments = (msg.attachments ?? []).filter((a) => a.type === 'text');
  if (textAttachments.length === 0) return msg.content;
  const blocks = textAttachments.map(
    (a) => `\n\n[Attached File: ${a.name}]\n\`\`\`\n${a.content.slice(0, 24000)}\n\`\`\``
  );
  return `${msg.content}${blocks.join('')}`;
}

function formatFriendlyError(err: unknown, provider: ProviderSettings['provider']): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('AbortError') || raw.includes('aborted')) {
    return 'Generation stopped.';
  }
  if (provider === 'ollama' && (raw.includes('Failed to fetch') || raw.includes('NetworkError'))) {
    return 'Could not reach Ollama at your configured URL. Make sure Ollama is running locally and started with `OLLAMA_ORIGINS="*"` (or your origin) so the browser can connect.';
  }
  if (raw.includes('401') || raw.includes('403') || raw.toLowerCase().includes('api key')) {
    return `Authentication failed (${raw}). Open Settings to verify your API key and permissions.`;
  }
  if (raw.includes('429')) {
    return `Rate limit reached (${raw}). Wait a moment or switch models/providers in Settings.`;
  }
  return raw;
}

export async function testProviderConnection(
  settings: ProviderSettings
): Promise<ConnectionTestResult> {
  if (settings.provider === 'preview') {
    return {
      ok: true,
      message: 'UI Preview Mode is active (offline demo; no live model connected).',
    };
  }

  try {
    if (settings.provider === 'ollama') {
      const base = settings.ollamaUrl.replace(/\/+$/, '');
      const res = await fetch(`${base}/api/tags`);
      if (!res.ok) {
        return { ok: false, message: `Ollama returned HTTP ${res.status}.` };
      }
      const data = (await res.json()) as { models?: Array<{ name: string }> };
      const models = (data.models ?? []).map((m) => m.name);
      return {
        ok: true,
        models,
        message:
          models.length > 0
            ? `Connected to Ollama (${models.length} model${models.length === 1 ? '' : 's'} found).`
            : 'Connected to Ollama, but no local models are pulled yet (run `ollama pull llama3.2`).',
      };
    }

    if (settings.provider === 'openai-compatible') {
      const base = settings.openaiBaseUrl.replace(/\/+$/, '');
      const res = await fetch(`${base}/models`, {
        headers: {
          Authorization: `Bearer ${settings.openaiApiKey.trim()}`,
        },
      });
      if (!res.ok) {
        return {
          ok: false,
          message: `Provider returned HTTP ${res.status}. Check your Base URL and API key.`,
        };
      }
      const data = (await res.json()) as { data?: Array<{ id: string }> };
      const models = (data.data ?? []).slice(0, 30).map((m) => m.id);
      return {
        ok: true,
        models,
        message: `Connected to OpenAI-compatible API (${models.length} models listed).`,
      };
    }

    if (settings.provider === 'gemini') {
      const key = encodeURIComponent(settings.geminiApiKey.trim());
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`
      );
      if (!res.ok) {
        return {
          ok: false,
          message: `Gemini API returned HTTP ${res.status}. Check your API key.`,
        };
      }
      const data = (await res.json()) as { models?: Array<{ name: string }> };
      const models = (data.models ?? [])
        .map((m) => m.name.replace(/^models\//, ''))
        .filter((name) => name.includes('gemini'))
        .slice(0, 20);
      return {
        ok: true,
        models,
        message: `Connected to Google Gemini API (${models.length} Gemini models available).`,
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

  if (settings.provider === 'preview' || !isProviderConfigured(settings)) {
    await streamPreviewResponse({ mode, memories, history, signal, onToken });
    return;
  }

  try {
    if (settings.provider === 'ollama') {
      await streamOllama({ settings, systemPrompt, history, signal, onToken });
      return;
    }
    if (settings.provider === 'openai-compatible') {
      await streamOpenAI({ settings, systemPrompt, history, signal, onToken });
      return;
    }
    if (settings.provider === 'gemini') {
      await streamGemini({ settings, systemPrompt, history, signal, onToken });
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

  const sections: string[] = [
    '> **UI Preview Mode (Offline Demo)** — No live API key or local Ollama server is connected yet, so this is a transparent local preview rather than a live model response. Open **Settings** anytime to connect Ollama, Gemini, or an OpenAI-compatible API.',
    '',
  ];

  if (mode === 'manas') {
    sections.push(
      '### Manas (Structured Perception)',
      `- **Input received:** ${promptText.slice(0, 140)}${promptText.length > 140 ? '…' : ''}`,
      `- **Attachments parsed:** ${attachments.length > 0 ? attachments.map((a) => `${a.name} (${a.type})`).join(', ') : 'None'}`,
      `- **Active Chitta-Store memories:** ${activeMemories.length > 0 ? activeMemories.map((m) => m.title).join(', ') : 'None enabled'}`,
      '',
      'In live mode, **Manas** inspects attached files, code, and images in structured detail before synthesizing an answer.'
    );
  } else if (mode === 'buddhi') {
    sections.push(
      '### Buddhi-Gate (Verification & Grounding)',
      '1. **Assumptions & Scope:** No live LLM endpoint is connected (`provider = preview`).',
      '2. **Counterarguments & Risks:** Offline preview cannot verify external facts or run live inference.',
      '3. **Safety & Accuracy Check:** Clearly labeled as UI Preview Mode so demo output is never mistaken for live AI.',
      `4. **Next Step:** Click **Settings -> Test Connection** to connect local Ollama or your own API key for \`"${promptText.slice(0, 80)}"\`.`
    );
  } else {
    const singleLineSummary = promptText.replace(/\s+/g, ' ').trim();
    sections.push(
      `Received your message: **${singleLineSummary.slice(0, 120)}${singleLineSummary.length > 120 ? '…' : ''}**`,
      '',
      activeMemories.length > 0
        ? `Chitta-Store has **${activeMemories.length}** active local ${activeMemories.length === 1 ? 'memory' : 'memories'} ready to inject into your system prompt.`
        : 'You can add persistent local context in **Chitta-Store** and switch between **Standard**, **Manas**, and **Buddhi-Gate** modes above.'
    );
  }

  const fullText = sections.join('\n');
  const words = fullText.split(/(\s+)/);
  for (const word of words) {
    if (signal.aborted) return;
    onToken(word);
    await new Promise((r) => setTimeout(r, 14));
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
  const base = settings.ollamaUrl.replace(/\/+$/, '');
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
    const errText = await res.text().catch(() => '');
    throw new Error(`Ollama HTTP ${res.status}${errText ? `: ${errText}` : ''}`);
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
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const parsed = JSON.parse(trimmed) as { message?: { content?: string } };
        if (parsed.message?.content) {
          onToken(parsed.message.content);
        }
      } catch {
        // Ignore partial JSON lines
      }
    }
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
  const base = settings.openaiBaseUrl.replace(/\/+$/, '');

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
    const errText = await res.text().catch(() => '');
    throw new Error(`API HTTP ${res.status}${errText ? `: ${errText.slice(0, 200)}` : ''}`);
  }

  await readSseStream(res.body, (data) => {
    if (data === '[DONE]') return;
    try {
      const parsed = JSON.parse(data) as {
        choices?: Array<{ delta?: { content?: string } }>;
      };
      const token = parsed.choices?.[0]?.delta?.content;
      if (token) onToken(token);
    } catch {
      // Ignore malformed SSE chunk
    }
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
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: settings.temperature },
      }),
      signal,
    }
  );

  if (!res.ok || !res.body) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini HTTP ${res.status}${errText ? `: ${errText.slice(0, 200)}` : ''}`);
  }

  await readSseStream(res.body, (data) => {
    try {
      const parsed = JSON.parse(data) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const parts = parsed.candidates?.[0]?.content?.parts ?? [];
      for (const p of parts) {
        if (p.text) onToken(p.text);
      }
    } catch {
      // Ignore malformed SSE chunk
    }
  });
}

async function readSseStream(
  body: ReadableStream<Uint8Array>,
  onData: (data: string) => void
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('data:')) {
        onData(trimmed.slice(5).trim());
      }
    }
  }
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
