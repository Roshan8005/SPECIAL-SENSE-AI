import React, { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Cpu, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { ThemeMode } from '../types/ai';

interface RegistryModel {
  id: string;
  provider: string;
  model_id: string;
  division: string;
  role: string;
  local_or_cloud: string;
  cost_tier: string;
  status: string;
  enabled: boolean;
}

interface AuditRecord {
  ts: number;
  action: string;
  division?: string;
  model?: string;
  local_or_cloud?: string;
  k3_state?: string;
  risk_level?: string;
}

interface UsageRecord {
  division: string;
  model: string;
  local_or_cloud: string;
  latency_ms: number;
  tokens_est: number;
}

interface RegistryGovernanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeMode;
  backendUrl?: string;
}

export const RegistryGovernanceModal: React.FC<RegistryGovernanceModalProps> = ({
  isOpen,
  onClose,
  theme,
  backendUrl = 'http://127.0.0.1:8080',
}) => {
  const [models, setModels] = useState<RegistryModel[]>([]);
  const [audit, setAudit] = useState<AuditRecord[]>([]);
  const [usage, setUsage] = useState<{ total_requests: number; total_tokens_est: number; records: UsageRecord[] }>({
    total_requests: 0,
    total_tokens_est: 0,
    records: [],
  });
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const load = async () => {
      try {
        const [rReg, rAud, rUse] = await Promise.all([
          fetch(`${backendUrl}/api/registry`),
          fetch(`${backendUrl}/api/governance/audit?limit=12`),
          fetch(`${backendUrl}/api/usage?limit=12`),
        ]);
        if (!rReg.ok) throw new Error('backend offline');
        const reg = await rReg.json();
        const aud = await rAud.json();
        const useData = await rUse.json();
        if (active) {
          setModels(reg.models ?? []);
          setAudit(aud.records ?? []);
          setUsage(useData);
          setOffline(false);
        }
      } catch {
        if (active) setOffline(true);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [isOpen, backendUrl]);

  if (!isOpen) return null;
  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className={`w-full max-w-4xl max-h-[85vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
          isDark
            ? 'bg-slate-900 border-slate-700/80 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div
          className={`flex items-center justify-between px-5 py-4 border-b ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="text-emerald-400" size={20} />
            <div>
              <h2 className="text-base font-semibold">20-Division Model Registry &amp; Governance</h2>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Trading &amp; Web3 divisions are strictly locked to Paper / Research / Testnet Mode.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-500/15"
            aria-label="Close Registry and Governance"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-xs">
          {offline ? (
            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300">
              FastAPI backend is not reachable at <code>{backendUrl}</code>. Start it with{' '}
              <code>python -m uvicorn backend.main:app --host 127.0.0.1 --port 8080</code>.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'}`}>
                  <div className="opacity-65 flex items-center gap-1.5"><Cpu size={13} /> Active Local Models</div>
                  <div className="text-lg font-bold mt-1">
                    {models.filter((m) => m.status === 'active').length}
                  </div>
                </div>
                <div className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'}`}>
                  <div className="opacity-65 flex items-center gap-1.5"><ShieldAlert size={13} /> Unconfigured Cloud Slots</div>
                  <div className="text-lg font-bold mt-1">
                    {models.filter((m) => m.status !== 'active').length}
                  </div>
                </div>
                <div className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'}`}>
                  <div className="opacity-65 flex items-center gap-1.5"><Activity size={13} /> Logged Requests / Est. Tokens</div>
                  <div className="text-lg font-bold mt-1">
                    {usage.total_requests} / {usage.total_tokens_est}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-sm mb-2">Registered Models (20-Division Network)</h3>
                <div className="space-y-1.5">
                  {models.map((m) => {
                    const active = m.status === 'active' && m.enabled;
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl border ${
                          isDark ? 'border-slate-800 bg-slate-950/40' : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2
                            size={14}
                            className={active ? 'text-emerald-400' : 'text-slate-500'}
                          />
                          <span className="font-mono font-semibold">{m.model_id}</span>
                          <span className="opacity-65">({m.provider} · {m.local_or_cloud})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400 font-mono">
                            {m.division}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded font-medium ${
                              active
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-slate-500/15 text-slate-400'
                            }`}
                          >
                            {active ? 'Active' : 'Unconfigured (BYOK Key Required)'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-sm mb-2">Recent Governance Audit Log</h3>
                {audit.length === 0 ? (
                  <p className="opacity-60">No audit records logged yet.</p>
                ) : (
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {audit
                      .slice()
                      .reverse()
                      .map((a, idx) => (
                        <div
                          key={idx}
                          className={`p-2 rounded-lg border font-mono text-[11px] flex flex-wrap justify-between gap-2 ${
                            isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
                          }`}
                        >
                          <span>
                            {a.action} · {a.model ?? 'gate'} ({a.local_or_cloud ?? 'local'})
                          </span>
                          <span className="opacity-70">
                            risk={a.risk_level ?? 'low'} · K3={a.k3_state ?? '1'}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
