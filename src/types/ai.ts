export type ReasoningMode = 'standard' | 'manas' | 'buddhi' | 'chitta';

export type ProviderId = 'ollama' | 'openai-compatible' | 'gemini' | 'preview';

export interface ProviderSettings {
  provider: ProviderId;
  ollamaUrl: string;
  ollamaModel: string;
  openaiBaseUrl: string;
  openaiApiKey: string;
  openaiModel: string;
  geminiApiKey: string;
  geminiModel: string;
  temperature: number;
  systemPrompt: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'text';
  mimeType: string;
  size: number;
  /** Base64 data URL for images, or UTF-8 text content for text/code/CSV files. */
  content: string;
}

export interface RoutingMeta {
  division: string;
  model: string;
  localOrCloud: string;
  k3State?: string;
  latencyMs?: number;
  tokensEst?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  mode?: ReasoningMode;
  attachments?: Attachment[];
  providerLabel?: string;
  routingMeta?: RoutingMeta;
  isPreview?: boolean;
  error?: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface MemoryItem {
  id: string;
  title: string;
  content: string;
  enabled: boolean;
  createdAt: number;
  updatedAt: number;
}

export type ThemeMode = 'dark' | 'light';
