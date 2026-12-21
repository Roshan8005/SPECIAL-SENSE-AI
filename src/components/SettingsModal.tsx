import React, { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Loader2, Shield, X, XCircle } from 'lucide-react';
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
    desc: 'OpenAI, OpenRouter, Groq, LM Studio',
  },
  { id: 'gemini', label: 'Google Gemini', desc: 'Direct Gemini API (BYOK)' },
  { id: 'preview', label: 'UI Preview Mode', desc: 'Offline demo without an API key' },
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
              <span>API keys stay strictly in your browser&apos;s localStorage.</span>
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
                <input
                  type="url"
                  value={draft.ollamaUrl}
                  onChange={(e) => setDraft({ ...draft, ollamaUrl: e.target.value })}
                  className={inputCls}
                  placeholder="http://localhost:11434"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 opacity-80">Model</label>
                <input
                  type="text"
                  value={draft.ollamaModel}
                  onChange={(e) => setDraft({ ...draft, ollamaModel: e.target.value })}
                  className={inputCls}
                  placeholder="llama3.2"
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
            </div>
          )}

          {draft.provider === 'openai-compatible' && (
            <div className="space-y-3">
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
              </div>
            </div>
          )}

          {draft.provider === 'gemini' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1 opacity-80">Gemini API Key</label>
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
