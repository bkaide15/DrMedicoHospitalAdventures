import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Sparkles, ArrowRight, Activity } from 'lucide-react';
import { ActiveQuizState } from '../types/game';
import { AnatomicalDiagram } from './AnatomicalDiagram';

interface QuizModalProps {
  quiz: ActiveQuizState;
  onComplete: (correct: boolean) => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({ quiz, onComplete }) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const { question, trigger } = quiz;
  const answered = selectedIndex !== null;
  const isCorrect = selectedIndex === question.correctIndex;

  // Reset local selection when quiz changes
  useEffect(() => {
    setSelectedIndex(null);
  }, [quiz]);

  // Keyboard shortcuts: 1-4 to pick option, Enter/Space to continue after answering
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!answered) {
        if (e.key === '1') setSelectedIndex(0);
        else if (e.key === '2') setSelectedIndex(1);
        else if (e.key === '3') setSelectedIndex(2);
        else if (e.key === '4') setSelectedIndex(3);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onComplete(selectedIndex === question.correctIndex);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [answered, selectedIndex, question.correctIndex, onComplete]);

  let modalTitle = 'Bio-Block Clinical Check';
  let correctStakesText = '';
  let wrongStakesText = '';

  if (trigger.type === 'bio_block') {
    modalTitle = 'Bio-Block Supply Check';
    correctStakesText = `${trigger.stakes.rewardLabel} (${trigger.stakes.rewardDetail})`;
    wrongStakesText = `${trigger.stakes.consolationLabel} (${trigger.stakes.consolationDetail})`;
  } else if (trigger.type === 'pneumatic_tube') {
    modalTitle = `${trigger.tubeLabel} Routing`;
    correctStakesText = `Portal Vein Shortcut (Warps ahead +${trigger.bonusAtp} ATP)`;
    wrongStakesText = 'GI Tract Detour (Underground hazard maze)';
  } else if (trigger.type === 'biopsy_node') {
    modalTitle = 'Biopsy Quiz Node — Targeted Therapy';
    correctStakesText =
      'Targeted Immunotherapy Beam (Pierces Carcinoma Prime shield for heavy damage)';
    wrongStakesText =
      'Mitotic Surge (Spawns 2 extra Metastasis Minions)';
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-title"
    >
      <div className="w-full max-w-3xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden text-slate-100">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <Activity className="w-5 h-5 text-teal-400 shrink-0" />
            <h2
              id="quiz-modal-title"
              className="font-display text-base sm:text-lg font-bold tracking-tight text-white truncate"
            >
              {modalTitle}
            </h2>
          </div>
          <span className="text-xs font-medium text-teal-300 whitespace-nowrap shrink-0">
            {question.system}
          </span>
        </div>

        {/* Stakes Banner (Always visible before answering) */}
        <div className="px-5 py-3 bg-slate-800/70 border-b border-slate-700/80 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="flex items-start gap-2 rounded-lg bg-emerald-950/70 border border-emerald-700/50 px-3 py-2">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-emerald-300">Correct: </span>
              <span className="text-emerald-100">{correctStakesText}</span>
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-lg bg-amber-950/70 border border-amber-700/50 px-3 py-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-amber-300">Incorrect: </span>
              <span className="text-amber-100">{wrongStakesText}</span>
            </div>
          </div>
        </div>

        {/* Question + Diagram Body */}
        <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className={question.diagramId ? 'md:col-span-7 space-y-4' : 'md:col-span-12 space-y-4'}>
            <p className="text-base sm:text-lg font-semibold leading-snug text-white">
              {question.question}
            </p>

            <div className="space-y-2">
              {question.options.map((opt, idx) => {
                const isSelected = selectedIndex === idx;
                const isRightOption = idx === question.correctIndex;

                let btnClass =
                  'bg-slate-800/90 border-slate-700 hover:border-teal-400 hover:bg-slate-800 text-slate-100';
                if (answered) {
                  if (isRightOption) {
                    btnClass =
                      'bg-emerald-900/70 border-emerald-400 text-emerald-50';
                  } else if (isSelected && !isRightOption) {
                    btnClass = 'bg-rose-900/70 border-rose-400 text-rose-50';
                  } else {
                    btnClass =
                      'bg-slate-900/60 border-slate-800 text-slate-400 opacity-75';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => setSelectedIndex(idx)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors flex items-center gap-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-teal-400 ${btnClass}`}
                  >
                    <span className="font-mono-tabular w-6 h-6 rounded-md bg-slate-950/70 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                      {idx + 1}
                    </span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {question.diagramId && (
            <div className="md:col-span-5">
              <AnatomicalDiagram diagramId={question.diagramId} />
            </div>
          )}
        </div>

        {/* Outcome & Continue Footer */}
        {answered && (
          <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              )}
              <div className="text-xs sm:text-sm">
                <p className={`font-semibold ${isCorrect ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {isCorrect
                    ? `Correct! Unlocked: ${correctStakesText}`
                    : `Incorrect — ${wrongStakesText}`}
                </p>
                <p className="text-slate-300 mt-0.5">{question.explanation}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onComplete(isCorrect)}
              className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
