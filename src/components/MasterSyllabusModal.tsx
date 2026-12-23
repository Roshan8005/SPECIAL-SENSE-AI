import React, { useState } from 'react';
import { BookOpen, CheckCircle2, GraduationCap, HelpCircle, Sparkles, X } from 'lucide-react';
import {
  MASTER_SYLLABUS_STAGES,
  SyllabusProgress,
  loadSyllabusProgress,
  saveSyllabusProgress,
} from '../data/syllabus';
import { ReasoningMode, ThemeMode } from '../types/ai';

interface MasterSyllabusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRunPrompt: (prompt: string, mode: ReasoningMode) => void;
  theme: ThemeMode;
}

export const MasterSyllabusModal: React.FC<MasterSyllabusModalProps> = ({
  isOpen,
  onClose,
  onRunPrompt,
  theme,
}) => {
  const [progress, setProgress] = useState<SyllabusProgress>(() => loadSyllabusProgress());
  const [selectedStage, setSelectedStage] = useState<number>(progress.currentStage || 1);

  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const stageObj =
    MASTER_SYLLABUS_STAGES.find((s) => s.stage === selectedStage) || MASTER_SYLLABUS_STAGES[0];
  const currentTopic =
    stageObj.topics.find((t) => t.id === progress.currentTopicId) || stageObj.topics[0];

  const markComplete = (topicId: string) => {
    const nextCompleted = progress.completedIds.includes(topicId)
      ? progress.completedIds
      : [...progress.completedIds, topicId];
    const idx = stageObj.topics.findIndex((t) => t.id === topicId);
    const nextTopic = stageObj.topics[idx + 1]?.id || topicId;
    const next: SyllabusProgress = {
      completedIds: nextCompleted,
      currentStage: stageObj.stage,
      currentTopicId: nextTopic,
    };
    setProgress(next);
    saveSyllabusProgress(next);
  };

  const triggerAction = (kind: 'teach' | 'quiz' | '14point', topicId: string, topicTitle: string) => {
    if (kind === 'teach') {
      onRunPrompt(
        `Teach me Topic ${topicId}: ${topicTitle} from Stage ${stageObj.stage} (${stageObj.title}). Start with intuition, include a concise code example, and flag any Kleene K3 uncertainty notes.`,
        'chitta'
      );
    } else if (kind === 'quiz') {
      onRunPrompt(
        `Quiz me on Topic ${topicId}: ${topicTitle} (Stage ${stageObj.stage}). Ask 3 progressive questions one by one and wait for my answers before revealing solutions.`,
        'buddhi'
      );
    } else {
      onRunPrompt(
        `Give me the full 14-point breakdown for Topic ${topicId}: ${topicTitle} (Stage ${stageObj.stage}: ${stageObj.title}), including a valid \`\`\`mermaid\`\`\` diagram for point #6 and Kleene K3 uncertainty notes for point #10.`,
        'chitta'
      );
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className={`w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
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
            <GraduationCap className="text-indigo-400" size={20} />
            <div>
              <h2 className="text-base font-semibold">Master Syllabus (12 Stages · 207 Topics)</h2>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Progress saved locally in Chitta-Store · {progress.completedIds.length} completed
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-500/15 transition-colors"
            aria-label="Close Master Syllabus"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 flex-1 min-h-0">
          <div
            className={`border-b md:border-b-0 md:border-r p-3 overflow-y-auto space-y-1 ${
              isDark ? 'border-slate-800 bg-slate-950/40' : 'border-slate-200 bg-slate-50'
            }`}
          >
            {MASTER_SYLLABUS_STAGES.map((s) => (
              <button
                key={s.stage}
                type="button"
                onClick={() => setSelectedStage(s.stage)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors ${
                  selectedStage === s.stage
                    ? 'bg-indigo-600 text-white font-medium'
                    : isDark
                    ? 'hover:bg-slate-800 text-slate-300'
                    : 'hover:bg-slate-200/70 text-slate-700'
                }`}
              >
                <div className="font-semibold">Stage {s.stage}</div>
                <div className="truncate opacity-85">{s.title}</div>
              </button>
            ))}
          </div>

          <div className="md:col-span-2 p-4 overflow-y-auto space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => triggerAction('teach', currentTopic.id, currentTopic.title)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
              >
                <Sparkles size={14} />
                Teach next topic ({currentTopic.id})
              </button>
              <button
                type="button"
                onClick={() => triggerAction('quiz', currentTopic.id, currentTopic.title)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                  isDark
                    ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                    : 'border-slate-300 hover:bg-slate-100 text-slate-800'
                }`}
              >
                <HelpCircle size={14} />
                Quiz me
              </button>
              <button
                type="button"
                onClick={() => triggerAction('14point', currentTopic.id, currentTopic.title)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                  isDark
                    ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                    : 'border-slate-300 hover:bg-slate-100 text-slate-800'
                }`}
              >
                <BookOpen size={14} />
                14-point breakdown
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold">
                Stage {stageObj.stage}: {stageObj.title}
              </h3>
              {stageObj.topics.map((t) => {
                const done = progress.completedIds.includes(t.id);
                return (
                  <div
                    key={t.id}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border text-xs ${
                      isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => markComplete(t.id)}
                        className={`shrink-0 ${done ? 'text-emerald-400' : 'text-slate-500 hover:text-indigo-400'}`}
                        title={done ? 'Completed in Chitta-Store' : 'Mark topic completed'}
                      >
                        <CheckCircle2 size={16} />
                      </button>
                      <span className="font-mono text-indigo-400 shrink-0">{t.id}</span>
                      <span className="truncate font-medium">{t.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerAction('14point', t.id, t.title)}
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-400 hover:bg-indigo-500/25 font-medium"
                    >
                      Study
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
