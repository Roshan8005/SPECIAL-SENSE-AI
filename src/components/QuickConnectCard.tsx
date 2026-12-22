import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Loader2,
  Server,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { ProviderSettings, ThemeMode } from '../types/ai';
import { ConnectionTestResult, testProviderConnection } from '../lib/aiEngine';

interface QuickConnectCardProps {
  settings: ProviderSettings;
  onSaveSettings: (next: ProviderSettings) => void;
  onTryPreview: () => void;
  theme: ThemeMode;
}

type QuickTab = 'gemini' | 'groq' | 'ollama' | 'openrouter';

const TABS: Array<{
  id: QuickTab;
  label: string;
  badge: string;
  keyUrl?: string;
  keyLabel?: string;
  hint: string;
}> = [
  {
    id: 'gemini',
    label: 'Google Gemini',
    badge: 'Free Tier',
    keyUrl: 'https://aistudio.google.com/apikey',
    keyLabel: 'Get Free Gemini Key',
    hint: 'Paste a Gemini API key from Google AI Studio (stored only on your device).',
  },
  {
    id: 'groq',
    label: 'Groq',
    badge: 'Free & Fast',
    keyUrl: 'https://console.groq.com/keys',
    keyLabel: 'Get Free Groq Key',
    hint: 'Ultra-fast Llama 3.3 70B inference via Groq OpenAI-compatible API.',
  },
  {
    id: 'ollama',
    label: 'Local Ollama',
    badge: '100% Offline',
    keyUrl: 'https://ollama.com/download',
    keyLabel: 'Download Ollama',
    hint: 'Run models privately on your own machine (`OLLAMA_ORIGINS="*" ollama serve`).',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter / OpenAI',
    badge: 'BYOK',
    keyUrl: 'https://openrouter.ai/keys',
    keyLabel: 'Get OpenRouter Key',
    hint: 'Connect OpenRouter (free & paid models) or OpenAI (`https://api.openai.com/v1`).',
  },
];

export const QuickConnectCard: React.FC<QuickConnectCardProps> = ({
  settings,
  onSaveSettings,
  onTryPreview,
  theme,
}) => {
  const [tab, setTab] = useState<QuickTab>('gemini');
  const [apiKey, setApiKey] = useState('');
  const [ollamaUrl, setOllamaUrl] = useState(settings.ollamaUrl || 'http://localhost:11434');
  const [ollamaModel, setOllamaModel] = useState(settings.ollamaModel || 'llama3.2:3b');
  const [openRouterUrl, setOpenRouterUrl] = useState('https://openrouter.ai/api/v1');
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<ConnectionTestResult | null>(null);

  const isDark = theme === 'dark';
  const activeTab = TABS.find((t) => t.id === tab)!;

  const buildCandidateSettings = (): ProviderSettings => {
    if (tab === 'gemini') {
      return { ...settings, provider: 'gemini', geminiApiKey: apiKey.trim() };
    }
    if (tab === 'groq') {
      return {
        ...settings,
        provider: 'openai-compatible',
        openaiBaseUrl: 'https://api.groq.com/openai/v1',
        openaiApiKey: apiKey.trim(),
        openaiModel: 'llama-3.3-70b-versatile',
      };
    }
    if (tab === 'openrouter') {
      return {
        ...settings,
        provider: 'openai-compatible',
        openaiBaseUrl: openRouterUrl.trim(),
        openaiApiKey: apiKey.trim(),
        openaiModel: openRouterUrl.includes('openai.com')
          ? 'gpt-4o-mini'
          : 'meta-llama/llama-3.3-70b-instruct:free',
      };
    }
    return {
      ...settings,
      provider: 'ollama',
      ollamaUrl: ollamaUrl.trim(),
      ollamaModel: ollamaModel.trim(),
    };
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = buildCandidateSettings();
    setTesting(true);
    setResult(null);
    const res = await testProviderConnection(candidate);
    setTesting(false);
    setResult(res);

    if (res.ok) {
      if (tab === 'ollama' && res.models && res.models.length > 0 && !res.models.includes(candidate.ollamaModel)) {
        candidate.ollamaModel = res.models[0];
      }
      if (tab === 'gemini' && res.models && res.models.length > 0 && !res.models.includes(candidate.geminiModel)) {
        candidate.geminiModel = res.models[0];
      }
      onSaveSettings(candidate);
    }
  };

  const inputCls = `w-full px-3 py-2 rounded-xl text-sm border outline-none transition-colors ${
    isDark
      ? 'bg-slate-950 border-slate-800 focus:border-indigo-500 text-slate-100'
      : 'bg-white border-slate-200 focus:border-indigo-500 text-slate-900'
  }`;

  return (
    <div
      className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${
        isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50 border-slate-200'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <KeyRound size={15} className="text-indigo-400" />
            <span>Connect a Free AI Provider to Get Real Answers</span>
          </h2>
          <p className="text-xs opacity-70 mt-0.5">
            Keys stay strictly in your browser&apos;s localStorage—no server or account required.
          </p>
        </div>
        <button
          type="button"
          onClick={onTryPreview}
          className={`self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs border whitespace-nowrap ${
            isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-white'
          }`}
        >
          Preview UI Layout (Offline Demo)
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setResult(null);
              }}
              className={`p-2 rounded-xl border text-left transition-colors ${
                active
                  ? 'border-indigo-500 bg-indigo-500/10'
                  : isDark
                    ? 'border-slate-800 hover:border-slate-700'
                    : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="text-xs font-semibold truncate">{t.label}</div>
              <div className="text-[10px] text-indigo-400 font-medium">{t.badge}</div>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleConnect} className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="opacity-75">{activeTab.hint}</span>
          {activeTab.keyUrl && (
            <a
              href={activeTab.keyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-indigo-400 hover:underline whitespace-nowrap shrink-0 font-medium"
            >
              <span>{activeTab.keyLabel}</span>
              <ExternalLink size={11} />
            </a>
          )}
        </div>

        {tab === 'ollama' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="url"
              value={ollamaUrl}
              onChange={(e) => setOllamaUrl(e.target.value)}
              placeholder="http://localhost:11434"
              aria-label="Ollama URL"
              className={inputCls}
            />
            <input
              type="text"
              value={ollamaModel}
              onChange={(e) => setOllamaModel(e.target.value)}
              placeholder="llama3.2:3b"
              aria-label="Ollama Model"
              className={inputCls}
            />
          </div>
        ) : (
          <div className="space-y-2">
            {tab === 'openrouter' && (
              <input
                type="url"
                value={openRouterUrl}
                onChange={(e) => setOpenRouterUrl(e.target.value)}
                placeholder="https://openrouter.ai/api/v1"
                aria-label="OpenAI-compatible Base URL"
                className={inputCls}
              />
            )}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={
                  tab === 'gemini'
                    ? 'Paste Gemini API key (AIza...)'
                    : tab === 'groq'
                      ? 'Paste Groq API key (gsk_...)'
                      : 'Paste API key (sk-...)'
                }
                aria-label="API Key"
                className={inputCls}
              />
              <button
                type="submit"
                disabled={testing || !apiKey.trim()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-45 text-white text-xs font-medium whitespace-nowrap shrink-0"
              >
                {testing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                <span>Test &amp; Start Chatting</span>
              </button>
            </div>
          </div>
        )}

        {tab === 'ollama' && (
          <button
            type="submit"
            disabled={testing}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-45 text-white text-xs font-medium"
          >
            {testing ? <Loader2 size={14} className="animate-spin" /> : <Server size={14} />}
            <span>Connect Local Ollama</span>
          </button>
        )}

        {result && (
          <div
            className={`p-2.5 rounded-xl text-xs flex items-start gap-2 border ${
              result.ok
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
            }`}
          >
            {result.ok ? (
              <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
            ) : (
              <XCircle size={14} className="shrink-0 mt-0.5" />
            )}
            <span>{result.message}</span>
          </div>
        )}
      </form>
    </div>
  );
};
