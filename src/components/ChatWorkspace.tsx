import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  Check,
  Copy,
  Eye,
  FileText,
  Mic,
  MicOff,
  PanelLeft,
  Paperclip,
  Pencil,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import {
  Attachment,
  ChatMessage,
  Conversation,
  MemoryItem,
  ProviderSettings,
  ReasoningMode,
  ThemeMode,
} from '../types/ai';
import {
  buildAttachmentFromFile,
  getProviderDisplayLabel,
  isProviderConfigured,
  streamChatResponse,
} from '../lib/aiEngine';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ChatWorkspaceProps {
  conversation: Conversation | null;
  onUpdateConversation: (conv: Conversation) => void;
  onCreateConversation: (initialMessage?: ChatMessage) => Conversation;
  settings: ProviderSettings;
  memories: MemoryItem[];
  onOpenSettings: () => void;
  onOpenMemories: () => void;
  onToggleSidebar: () => void;
  theme: ThemeMode;
}

const MODES: Array<{
  id: ReasoningMode;
  label: string;
  desc: string;
  icon: React.ReactNode;
}> = [
  { id: 'standard', label: 'Standard', desc: 'Fast direct answer', icon: <Sparkles size={13} /> },
  {
    id: 'manas',
    label: 'Manas',
    desc: 'Structured perception of text, code & images',
    icon: <Eye size={13} />,
  },
  {
    id: 'buddhi',
    label: 'Buddhi-Gate',
    desc: 'Assumptions, risks & verification check',
    icon: <ShieldCheck size={13} />,
  },
];

const STARTER_PROMPTS = [
  {
    label: 'Summarize',
    mode: 'manas' as ReasoningMode,
    prompt: 'Summarize the key points, open questions, and action items from these notes:\n\n',
  },
  {
    label: 'Debug Code',
    mode: 'manas' as ReasoningMode,
    prompt: 'Inspect this code snippet for bugs, edge cases, and performance improvements:\n\n```\n\n```',
  },
  {
    label: 'Draft Email',
    mode: 'standard' as ReasoningMode,
    prompt: 'Draft a concise, polite email about: ',
  },
  {
    label: 'Study Explainer',
    mode: 'buddhi' as ReasoningMode,
    prompt: 'Explain this concept clearly with a concrete analogy and verify common misconceptions: ',
  },
  {
    label: 'Radiology / Study Note',
    mode: 'buddhi' as ReasoningMode,
    prompt:
      'Organize these radiology study notes into structured headings (Findings, Differential, Key Pearls) without inventing missing measurements:\n\n',
  },
];

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const ChatWorkspace: React.FC<ChatWorkspaceProps> = ({
  conversation,
  onUpdateConversation,
  onCreateConversation,
  settings,
  memories,
  onOpenSettings,
  onOpenMemories,
  onToggleSidebar,
  theme,
}) => {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<ReasoningMode>('standard');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [isListening, setIsListening] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? ((window as unknown as Record<string, unknown>).SpeechRecognition ||
          (window as unknown as Record<string, unknown>).webkitSpeechRecognition) as
          | (new () => SpeechRecognitionInstance)
          | undefined
      : undefined;

  useEffect(() => {
    if ((conversation?.messages.length ?? 0) > 0) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversation?.messages.length, isStreaming]);

  const isDark = theme === 'dark';
  const configured = isProviderConfigured(settings);
  const providerLabel = getProviderDisplayLabel(settings);
  const activeMemoryCount = memories.filter((m) => m.enabled).length;

  const stopGeneration = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const runAssistantTurn = async (
    targetConv: Conversation,
    historyUpToUser: ChatMessage[],
    turnMode: ReasoningMode
  ) => {
    const assistantId = crypto.randomUUID();
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      createdAt: Date.now(),
      mode: turnMode,
      providerLabel,
      isPreview: !configured || settings.provider === 'preview',
    };

    let currentConv: Conversation = {
      ...targetConv,
      updatedAt: Date.now(),
      messages: [...historyUpToUser, assistantMsg],
    };
    onUpdateConversation(currentConv);

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    try {
      let accumulated = '';
      await streamChatResponse({
        settings,
        mode: turnMode,
        memories,
        history: historyUpToUser,
        signal: controller.signal,
        onToken: (chunk) => {
          accumulated += chunk;
          currentConv = {
            ...currentConv,
            updatedAt: Date.now(),
            messages: currentConv.messages.map((m) =>
              m.id === assistantId ? { ...m, content: accumulated } : m
            ),
          };
          onUpdateConversation(currentConv);
        },
      });
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      currentConv = {
        ...currentConv,
        updatedAt: Date.now(),
        messages: currentConv.messages.map((m) =>
          m.id === assistantId ? { ...m, error: errMsg } : m
        ),
      };
      onUpdateConversation(currentConv);
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if ((!text && attachments.length === 0) || isStreaming) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text || '(Attached files)',
      createdAt: Date.now(),
      mode,
      attachments: attachments.length > 0 ? [...attachments] : undefined,
    };

    setInput('');
    setAttachments([]);

    let conv = conversation;
    if (!conv) {
      conv = onCreateConversation(userMsg);
      await runAssistantTurn(conv, conv.messages, mode);
    } else {
      const updatedTitle =
        conv.messages.length === 0
          ? text.slice(0, 44) || attachments[0]?.name || 'New Chat'
          : conv.title;
      const nextHistory = [...conv.messages, userMsg];
      const nextConv: Conversation = {
        ...conv,
        title: updatedTitle,
        updatedAt: Date.now(),
        messages: nextHistory,
      };
      onUpdateConversation(nextConv);
      await runAssistantTurn(nextConv, nextHistory, mode);
    }
  };

  const handleRegenerate = async () => {
    if (!conversation || isStreaming || conversation.messages.length === 0) return;
    const msgs = [...conversation.messages];
    if (msgs[msgs.length - 1].role === 'assistant') {
      msgs.pop();
    }
    const lastUser = [...msgs].reverse().find((m) => m.role === 'user');
    if (!lastUser) return;
    await runAssistantTurn(conversation, msgs, lastUser.mode ?? mode);
  };

  const handleEditResend = async (msgId: string) => {
    if (!conversation || isStreaming || !editingText.trim()) return;
    const idx = conversation.messages.findIndex((m) => m.id === msgId);
    if (idx === -1) return;
    const truncated = conversation.messages.slice(0, idx + 1).map((m, i) =>
      i === idx ? { ...m, content: editingText.trim(), mode } : m
    );
    setEditingMsgId(null);
    setEditingText('');
    await runAssistantTurn(conversation, truncated, mode);
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const parsed: Attachment[] = [];
    for (const file of Array.from(files).slice(0, 5)) {
      try {
        parsed.push(await buildAttachmentFromFile(file));
      } catch {
        // Skip unreadable file
      }
    }
    setAttachments((prev) => [...prev, ...parsed]);
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const imageFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) imageFiles.push(f);
      }
    }
    if (imageFiles.length > 0) {
      e.preventDefault();
      for (const f of imageFiles) {
        const att = await buildAttachmentFromFile(f);
        setAttachments((prev) => [...prev, att]);
      }
    }
  };

  const toggleVoice = () => {
    if (!SpeechRecognitionCtor) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const rec = new SpeechRecognitionCtor();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';
    rec.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0]?.transcript ?? '')
        .join(' ')
        .trim();
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const messages = conversation?.messages ?? [];

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      {/* Top Bar */}
      <header
        className={`px-3 sm:px-5 py-2.5 border-b flex items-center justify-between gap-2 shrink-0 ${
          isDark ? 'border-slate-800 bg-slate-950/70' : 'border-slate-200 bg-white/80'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
            className="p-2 rounded-lg hover:bg-slate-500/15"
          >
            <PanelLeft size={18} />
          </button>
          <span className="text-sm font-semibold truncate">
            {conversation?.title || 'New Chat'}
          </span>
        </div>

        {/* Reasoning Mode Switcher */}
        <div
          className={`hidden sm:flex items-center p-0.5 rounded-xl border text-xs ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
          }`}
          role="group"
          aria-label="Reasoning mode"
        >
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                title={m.desc}
                onClick={() => setMode(m.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMemories}
            aria-label={`Open Chitta-Store Memory (${activeMemoryCount} active)`}
            title="Chitta-Store Persistent Memory"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border whitespace-nowrap shrink-0 transition-colors ${
              isDark
                ? 'border-slate-800 hover:bg-slate-900'
                : 'border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Brain size={14} className="text-indigo-400" />
            <span className="hidden lg:inline">Chitta-Store</span>
            <span className="font-mono text-[11px] opacity-75">({activeMemoryCount})</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={`AI Provider Settings (${providerLabel})`}
            title={`AI Provider Settings (${providerLabel})`}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border whitespace-nowrap shrink-0 transition-colors ${
              configured
                ? isDark
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-emerald-500/40 bg-emerald-50 text-emerald-700'
                : isDark
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                  : 'border-amber-500/40 bg-amber-50 text-amber-800'
            }`}
          >
            <Settings size={13} />
            <span className="hidden md:inline max-w-[160px] truncate">{providerLabel}</span>
          </button>
        </div>
      </header>

      {/* Mobile Reasoning Mode Bar */}
      <div
        className={`sm:hidden px-3 py-1.5 border-b flex items-center gap-1 overflow-x-auto ${
          isDark ? 'border-slate-800 bg-slate-950/40' : 'border-slate-200 bg-slate-50'
        }`}
      >
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium shrink-0 ${
              mode === m.id ? 'bg-indigo-600 text-white' : 'opacity-70'
            }`}
          >
            {m.icon}
            <span>{m.label}</span>
          </button>
        ))}
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <div className="pt-2 pb-6 sm:py-8 space-y-6">
              <div className="text-center space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <Sparkles size={13} />
                  <span>Special Sense AI · Manas · Buddhi-Gate · Chitta-Store</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Local-First, Privacy-Respecting AI
                </h1>
                <p className="text-sm opacity-70 max-w-lg mx-auto">
                  Connect local Ollama or your own API key in browser storage—or test the full
                  interface immediately in UI Preview Mode.
                </p>
              </div>

              {!configured && (
                <div
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isDark
                      ? 'bg-slate-900/80 border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="text-sm font-semibold">No live model connected yet</div>
                    <p className="text-xs opacity-70">
                      Connect local Ollama (<code>localhost:11434</code>), Gemini, or an
                      OpenAI-compatible endpoint—or send a message now in clearly labeled UI Preview
                      Mode.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={onOpenSettings}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
                    >
                      Connect Ollama / API Key
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSend('Show me how Manas, Buddhi-Gate, and Chitta-Store work.')}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border ${
                        isDark
                          ? 'border-slate-700 hover:bg-slate-800'
                          : 'border-slate-300 hover:bg-white'
                      }`}
                    >
                      Try UI Preview Mode
                    </button>
                  </div>
                </div>
              )}

              <div>
                <div className="text-xs font-medium opacity-60 mb-2.5">Starter Templates</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STARTER_PROMPTS.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => {
                        setMode(tpl.mode);
                        setInput(tpl.prompt);
                      }}
                      className={`text-left p-3.5 rounded-xl border transition-colors ${
                        isDark
                          ? 'bg-slate-900/50 border-slate-800 hover:border-indigo-500/50'
                          : 'bg-white border-slate-200 hover:border-indigo-400'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">{tpl.label}</span>
                        <span className="text-[10px] uppercase tracking-wider opacity-60">
                          {tpl.mode}
                        </span>
                      </div>
                      <div className="text-xs opacity-65 mt-1 line-clamp-2">{tpl.prompt}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const isLast = idx === messages.length - 1;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[92%] sm:max-w-[85%] rounded-2xl px-4 py-3 ${
                      isUser
                        ? 'bg-indigo-600 text-white'
                        : isDark
                          ? 'bg-slate-900 border border-slate-800 text-slate-100'
                          : 'bg-slate-100 border border-slate-200 text-slate-900'
                    }`}
                  >
                    {!isUser && (
                      <div className="flex flex-wrap items-center gap-1.5 mb-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 font-medium capitalize">
                          {msg.mode === 'buddhi'
                            ? 'Buddhi-Gate'
                            : msg.mode === 'manas'
                              ? 'Manas'
                              : 'Standard'}
                        </span>
                        {msg.isPreview ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 font-medium">
                            UI Preview Mode (Offline)
                          </span>
                        ) : (
                          msg.providerLabel && (
                            <span className="opacity-55">{msg.providerLabel}</span>
                          )
                        )}
                      </div>
                    )}

                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-2">
                        {msg.attachments.map((att) =>
                          att.type === 'image' ? (
                            <img
                              key={att.id}
                              src={att.content}
                              alt={att.name}
                              className="max-h-40 rounded-lg border border-white/15 object-cover"
                            />
                          ) : (
                            <span
                              key={att.id}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/20 text-xs"
                            >
                              <FileText size={12} />
                              <span>{att.name}</span>
                            </span>
                          )
                        )}
                      </div>
                    )}

                    {editingMsgId === msg.id ? (
                      <div className="space-y-2 min-w-[260px]">
                        <textarea
                          rows={3}
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="w-full p-2 rounded-lg bg-black/25 text-white text-sm outline-none border border-white/20"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingMsgId(null)}
                            className="px-2.5 py-1 rounded-lg text-xs bg-black/20"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditResend(msg.id)}
                            className="px-2.5 py-1 rounded-lg text-xs bg-white text-indigo-700 font-medium"
                          >
                            Save &amp; Resend
                          </button>
                        </div>
                      </div>
                    ) : msg.error ? (
                      <div className="flex items-start gap-2 text-xs text-rose-400">
                        <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                        <span>{msg.error}</span>
                      </div>
                    ) : (
                      <MarkdownRenderer
                        content={msg.content || (isStreaming && isLast ? 'Thinking…' : '')}
                      />
                    )}
                  </div>

                  {/* Message Actions */}
                  {editingMsgId !== msg.id && (
                    <div className="flex items-center gap-1 mt-1 px-1 text-xs opacity-60">
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(msg.content);
                          setCopiedMsgId(msg.id);
                          setTimeout(() => setCopiedMsgId(null), 1500);
                        }}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-500/15"
                      >
                        {copiedMsgId === msg.id ? <Check size={12} /> : <Copy size={12} />}
                        <span>{copiedMsgId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>

                      {isUser && !isStreaming && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMsgId(msg.id);
                            setEditingText(msg.content);
                          }}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-500/15"
                        >
                          <Pencil size={12} />
                          <span>Edit</span>
                        </button>
                      )}

                      {!isUser && isLast && !isStreaming && (
                        <button
                          type="button"
                          onClick={handleRegenerate}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-500/15"
                        >
                          <RefreshCw size={12} />
                          <span>Regenerate</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>
      </div>

      {/* Composer */}
      <div
        className={`px-3 sm:px-6 py-3 border-t shrink-0 ${
          isDark ? 'border-slate-800 bg-slate-950/80' : 'border-slate-200 bg-white/90'
        }`}
      >
        <div className="max-w-3xl mx-auto">
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-xs border ${
                    isDark ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-300'
                  }`}
                >
                  {att.type === 'image' ? (
                    <img src={att.content} alt={att.name} className="w-5 h-5 rounded object-cover" />
                  ) : (
                    <FileText size={13} />
                  )}
                  <span className="max-w-[140px] truncate">{att.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${att.name}`}
                    onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                    className="opacity-70 hover:opacity-100"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div
            className={`flex items-end gap-2 p-2 rounded-2xl border ${
              isDark
                ? 'bg-slate-900 border-slate-800 focus-within:border-indigo-500'
                : 'bg-slate-50 border-slate-200 focus-within:border-indigo-500'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,.txt,.md,.csv,.json,.py,.ts,.tsx,.js,.jsx,.html,.css"
              className="hidden"
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = '';
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach files or images"
              title="Attach image or text/code/CSV file"
              className="p-2 rounded-xl opacity-70 hover:opacity-100 hover:bg-slate-500/15"
            >
              <Paperclip size={18} />
            </button>

            {SpeechRecognitionCtor && (
              <button
                type="button"
                onClick={toggleVoice}
                aria-label="Voice input"
                title="Voice dictation"
                className={`p-2 rounded-xl transition-colors ${
                  isListening
                    ? 'bg-rose-500/20 text-rose-400'
                    : 'opacity-70 hover:opacity-100 hover:bg-slate-500/15'
                }`}
              >
                {isListening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
            )}

            <textarea
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
              }}
              onPaste={handlePaste}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Message Special Sense AI..."
              aria-label="Message input"
              className="flex-1 bg-transparent resize-none outline-none text-sm py-2 max-h-40 overflow-y-auto"
            />

            {isStreaming ? (
              <button
                type="button"
                onClick={stopGeneration}
                aria-label="Stop generating"
                className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white"
              >
                <Square size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!input.trim() && attachments.length === 0}
                aria-label="Send message"
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition-colors"
              >
                <Send size={16} />
              </button>
            )}
          </div>
          <div className="text-[11px] opacity-50 text-center mt-1.5">
            All chats, Chitta-Store memories, and API keys stay locally in your browser.
          </div>
        </div>
      </div>
    </div>
  );
};
