import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
  Shield,
  X,
  XCircle,
} from 'lucide-react';
import { ProviderId, ProviderSettings, ThemeMode } from '../types/ai';
import { ConnectionTestResult, testProviderConnection } from '../lib/aiEngine';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ProviderSettings;
  onSaveSettings: (next: ProviderSettings) => void;
  theme: ThemeMode;
}

const PROVIDERS: Array<{ id: ProviderId; label: string; desc: string }> = [
  { id: 'ollama', label: 'Ollama (Local)', desc: 'Offline local models on localhost:11434' },
  {
    id: 'openai-compatible',
    label: 'OpenAI-Compatible',
    desc: 'OpenAI, Groq, OpenRouter, LM Studio',
  },
  { id: 'gemini', label: 'Google Gemini', desc: 'Free-tier / direct Gemini API (BYOK)' },
  { id: 'preview', label: 'UI Preview Mode', desc: 'Offline demo without an API key' },
];

const OLLAMA_COMMANDS = [
  { label: 'Pull Llama 3.2 (3B)', cmd: 'ollama pull llama3.2:3b' },
  { label: 'Pull Qwen 2.5 (3B)', cmd: 'ollama pull qwen2.5:3b' },
  { label: 'Start with Browser CORS', cmd: 'OLLAMA_ORIGINS="*" ollama serve' },
];

const BYOK_PRESETS = [
  {
    label: 'Groq (Free tier)',
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'llama-3.3-70b-versatile',
    keyUrl: 'https://console.groq.com/keys',
  },
  {
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'meta-llama/llama-3.3-70b-instruct:free',
    keyUrl: 'https://openrouter.ai/keys',
  },
  {
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    keyUrl: 'https://platform.openai.com/api-keys',
  },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  theme,
}) => {
  const [draft, setDraft] = useState<ProviderSettings>(settings);
  const [showKeys, setShowKeys] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<ConnectionTestResult | null>(null);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
      setTestResult(null);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const isDark = theme === 'dark';

  const inputCls = `w-full px-3 py-2 rounded-xl text-sm border outline-none transition-colors ${
    isDark
      ? 'bg-slate-950 border-slate-800 focus:border-indigo-500 text-slate-100'
      : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-900'
  }`;

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testProviderConnection(draft);
    setTestResult(res);
    if (res.ok && res.models && res.models.length > 0) {
      if (draft.provider === 'ollama' && !res.models.includes(draft.ollamaModel)) {
        setDraft((prev) => ({ ...prev, ollamaModel: res.models![0] }));
      }
    }
    setTesting(false);
  };

  const handleCopyCmd = async (cmd: string) => {
    await navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 1500);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Provider and Model Settings"
    >
      <div
        className={`w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
          isDark
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="px-5 py-4 border-b border-inherit flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">AI Provider &amp; Local Settings</h2>
            <p className="text-xs opacity-65 flex items-center gap-1 mt-0.5">
              <Shield size={12} className="text-emerald-400" />
              <span>API keys stay strictly on your device in browser localStorage.</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="p-1.5 rounded-lg hover:bg-slate-500/15"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium mb-2 opacity-80">Provider</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PROVIDERS.map((p) => {
                const active = draft.provider === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setDraft({ ...draft, provider: p.id });
                      setTestResult(null);
                    }}
                    className={`text-left p-2.5 rounded-xl border transition-colors ${
                      active
                        ? 'border-indigo-500 bg-indigo-500/10'
                        : isDark
                          ? 'border-slate-800 hover:border-slate-700'
                          : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-semibold">{p.label}</div>
                    <div className="text-[11px] opacity-65 mt-0.5">{p.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {draft.provider === 'ollama' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1 opacity-80">Ollama URL</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={draft.ollamaUrl}
                    onChange={(e) => setDraft({ ...draft, ollamaUrl: e.target.value })}
                    className={inputCls}
                    placeholder="http://localhost:11434"
                  />
                  <button
                    type="button"
                    onClick={handleTest}
                    disabled={testing}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border shrink-0 ${
                      isDark
                        ? 'border-slate-700 hover:bg-slate-800'
                        : 'border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <RefreshCw size={13} className={testing ? 'animate-spin' : ''} />
                    <span>Refresh Models</span>
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 opacity-80">Model</label>
                <input
                  type="text"
                  value={draft.ollamaModel}
                  onChange={(e) => setDraft({ ...draft, ollamaModel: e.target.value })}
                  className={inputCls}
                  placeholder="llama3.2:3b"
                />
                {testResult?.models && testResult.models.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {testResult.models.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDraft({ ...draft, ollamaModel: m })}
                        className="px-2 py-0.5 rounded-md text-[11px] bg-indigo-500/15 text-indigo-400 hover:bg-indigo-500/25"
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div
                className={`p-3 rounded-xl border text-xs space-y-2 ${
                  isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Quick Local Setup Commands</span>
                  <a
                    href="https://ollama.com/download"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-400 hover:underline"
                  >
                    <span>Download Ollama</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
                {OLLAMA_COMMANDS.map((item) => (
                  <div key={item.cmd} className="flex items-center justify-between gap-2">
                    <span className="opacity-70">{item.label}:</span>
                    <button
                      type="button"
                      onClick={() => handleCopyCmd(item.cmd)}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md font-mono text-[11px] bg-slate-500/15 hover:bg-slate-500/25"
                    >
                      <span>{item.cmd}</span>
                      {copiedCmd === item.cmd ? (
                        <Check size={11} className="text-emerald-400" />
                      ) : (
                        <Copy size={11} />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {draft.provider === 'openai-compatible' && (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium opacity-80">Quick Presets &amp; API Keys</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BYOK_PRESETS.map((preset) => (
                    <div key={preset.label} className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            openaiBaseUrl: preset.baseUrl,
                            openaiModel: preset.model,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg text-[11px] bg-indigo-500/15 text-indigo-400 hover:bg-indigo-500/25 font-medium"
                      >
                        {preset.label}
                      </button>
                      <a
                        href={preset.keyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Get ${preset.label} API Key`}
                        className="p-1 rounded-md opacity-70 hover:opacity-100 text-indigo-400"
                      >
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1 opacity-80">Base URL</label>
                <input
                  type="url"
                  value={draft.openaiBaseUrl}
                  onChange={(e) => setDraft({ ...draft, openaiBaseUrl: e.target.value })}
                  className={inputCls}
                  placeholder="https://api.openai.com/v1"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 opacity-80">API Key</label>
                <div className="relative">
                  <input
                    type={showKeys ? 'text' : 'password'}
                    value={draft.openaiApiKey}
                    onChange={(e) => setDraft({ ...draft, openaiApiKey: e.target.value })}
                    className={`${inputCls} pr-10`}
                    placeholder="sk-..."
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeys(!showKeys)}
                    aria-label="Toggle API key visibility"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                  >
                    {showKeys ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 opacity-80">Model</label>
                <input
                  type="text"
                  value={draft.openaiModel}
                  onChange={(e) => setDraft({ ...draft, openaiModel: e.target.value })}
                  className={inputCls}
                  placeholder="gpt-4o-mini"
                />
                {testResult?.models && testResult.models.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 max-h-24 overflow-y-auto">
                    {testResult.models.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDraft({ ...draft, openaiModel: m })}
                        className="px-2 py-0.5 rounded-md text-[11px] bg-indigo-500/15 text-indigo-400 hover:bg-indigo-500/25"
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {draft.provider === 'gemini' && (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium opacity-80">Gemini API Key</label>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:underline"
                  >
                    <span>Get Gemini API Key</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showKeys ? 'text' : 'password'}
                    value={draft.geminiApiKey}
                    onChange={(e) => setDraft({ ...draft, geminiApiKey: e.target.value })}
                    className={`${inputCls} pr-10`}
                    placeholder="AIza..."
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeys(!showKeys)}
                    aria-label="Toggle Gemini API key visibility"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                  >
                    {showKeys ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 opacity-80">Gemini Model</label>
                <input
                  type="text"
                  value={draft.geminiModel}
                  onChange={(e) => setDraft({ ...draft, geminiModel: e.target.value })}
                  className={inputCls}
                  placeholder="gemini-2.5-flash"
                />
                {testResult?.models && testResult.models.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 max-h-24 overflow-y-auto">
                    {testResult.models.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDraft({ ...draft, geminiModel: m })}
                        className="px-2 py-0.5 rounded-md text-[11px] bg-indigo-500/15 text-indigo-400 hover:bg-indigo-500/25"
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between text-xs font-medium mb-1 opacity-80">
              <span>Temperature</span>
              <span className="font-mono">{draft.temperature.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={draft.temperature}
              onChange={(e) => setDraft({ ...draft, temperature: Number(e.target.value) })}
              className="w-full accent-indigo-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 opacity-80">Base System Prompt</label>
            <textarea
              rows={3}
              value={draft.systemPrompt}
              onChange={(e) => setDraft({ ...draft, systemPrompt: e.target.value })}
              className={inputCls}
            />
          </div>

          {testResult && (
            <div
              className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
                testResult.ok
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
              ) : (
                <XCircle size={15} className="shrink-0 mt-0.5" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-inherit">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                isDark
                  ? 'border-slate-700 hover:bg-slate-800'
                  : 'border-slate-300 hover:bg-slate-100'
              }`}
            >
              {testing && <Loader2 size={13} className="animate-spin" />}
              <span>Test Connection</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl text-xs font-medium opacity-75 hover:opacity-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
              >
                Save Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
