import { Conversation, MemoryItem, ProviderSettings, ThemeMode } from '../types/ai';

const CONVERSATIONS_KEY = 'special_sense_conversations_v1';
const ACTIVE_CONV_KEY = 'special_sense_active_conv_v1';
const MEMORIES_KEY = 'special_sense_memories_v1';
const SETTINGS_KEY = 'special_sense_settings_v1';
const THEME_KEY = 'special_sense_theme_v1';

export const DEFAULT_SETTINGS: ProviderSettings = {
  provider: 'ollama',
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'master-tutor',
  openaiBaseUrl: 'https://api.openai.com/v1',
  openaiApiKey: '',
  openaiModel: 'gpt-4o-mini',
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  temperature: 0.4,
  systemPrompt:
    'You are Special Sense AI, a helpful, honest, privacy-respecting assistant. Be concise, accurate, and explicit about uncertainty.',
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadConversations(): Conversation[] {
  return safeParse<Conversation[]>(localStorage.getItem(CONVERSATIONS_KEY), []);
}

export function saveConversations(conversations: Conversation[]): void {
  localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
}

export function loadActiveConversationId(): string | null {
  return localStorage.getItem(ACTIVE_CONV_KEY);
}

export function saveActiveConversationId(id: string | null): void {
  if (id) {
    localStorage.setItem(ACTIVE_CONV_KEY, id);
  } else {
    localStorage.removeItem(ACTIVE_CONV_KEY);
  }
}

export function loadMemories(): MemoryItem[] {
  return safeParse<MemoryItem[]>(localStorage.getItem(MEMORIES_KEY), []);
}

export function saveMemories(memories: MemoryItem[]): void {
  localStorage.setItem(MEMORIES_KEY, JSON.stringify(memories));
}

export function loadSettings(): ProviderSettings {
  const saved = safeParse<Partial<ProviderSettings>>(localStorage.getItem(SETTINGS_KEY), {});
  return { ...DEFAULT_SETTINGS, ...saved };
}

export function saveSettings(settings: ProviderSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY);
  return saved === 'light' ? 'light' : 'dark';
}

export function saveTheme(theme: ThemeMode): void {
  localStorage.setItem(THEME_KEY, theme);
}

export function exportConversationMarkdown(conv: Conversation): void {
  const lines: string[] = [
    `# ${conv.title}`,
    '',
    `_Exported from Special Sense AI on ${new Date().toISOString()}_`,
    '',
  ];
  for (const msg of conv.messages) {
    const roleLabel = msg.role === 'user' ? 'User' : `Special Sense AI (${msg.mode ?? 'standard'})`;
    lines.push(`## ${roleLabel}`);
    lines.push('');
    if (msg.attachments && msg.attachments.length > 0) {
      lines.push(
        `Attachments: ${msg.attachments.map((a) => `${a.name} (${a.type})`).join(', ')}`
      );
      lines.push('');
    }
    lines.push(msg.content);
    lines.push('');
  }
  downloadBlob(
    lines.join('\n'),
    `${slugify(conv.title || 'chat')}.md`,
    'text/markdown;charset=utf-8'
  );
}

export function exportConversationJson(conv: Conversation): void {
  downloadBlob(
    JSON.stringify(conv, null, 2),
    `${slugify(conv.title || 'chat')}.json`,
    'application/json;charset=utf-8'
  );
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'conversation';
}

function downloadBlob(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
