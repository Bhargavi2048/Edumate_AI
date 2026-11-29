import React from 'react';
import {
  Trophy,
  ArrowRight,
  RotateCcw,
  Sparkles,
  BookOpen,
  Coffee,
  CheckCircle2,
  Award,
  GraduationCap
} from 'lucide-react';
import { LanguageMode } from '../types';
import { UI_TRANSLATIONS } from '../utils/translations';

interface UnitCompletionModalProps {
  isOpen: boolean;
  unitTitle: string;
  nextUnitTitle?: string;
  currentUnitNumber?: number; // 1, 2, 3, 4, 5
  totalUnits?: number; // default 5
  isDarkMode: boolean;
  languageMode?: LanguageMode;
  onContinueToNextUnit: () => void;
  onReviewUnit: () => void;
  onSwitchTopic: () => void;
  onViewCertificate?: () => void;
  onExportSummary?: () => void;
  onOpenFlashcards?: () => void;
}

export const UnitCompletionModal: React.FC<UnitCompletionModalProps> = ({
  isOpen,
  unitTitle,
  nextUnitTitle,
  currentUnitNumber = 1,
  totalUnits = 5,
  isDarkMode,
  languageMode = 'en',
  onContinueToNextUnit,
  onReviewUnit,
  onSwitchTopic,
  onViewCertificate,
  onExportSummary,
  onOpenFlashcards
}) => {
  if (!isOpen) return null;

  const t = UI_TRANSLATIONS[languageMode] || UI_TRANSLATIONS.en;
  const isFinalUnit = currentUnitNumber >= totalUnits;
  const nextUnitNumber = currentUnitNumber + 1;

  const continueLabels: Record<number, string> = {
    2: t.continueToUnit2 || 'Yes, Continue to Unit 2',
    3: t.continueToUnit3 || 'Yes, Advance to Unit 3',
    4: t.continueToUnit4 || 'Yes, Advance to Unit 4',
    5: t.continueToUnit5 || 'Yes, Advance to Final Unit 5 🎓'
  };

  const continueButtonText = continueLabels[nextUnitNumber] || `Yes, Continue to Unit ${nextUnitNumber}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden flex flex-col transition-all ${
        isDarkMode
          ? 'bg-slate-900 border-indigo-500/30 text-white'
          : 'bg-white border-indigo-100 text-slate-900 shadow-indigo-100/50'
      }`}>
        {/* Celebration Header */}
        <div className={`p-6 text-center border-b relative overflow-hidden ${
          isDarkMode
            ? 'bg-gradient-to-b from-indigo-950/60 to-slate-900 border-slate-800'
            : 'bg-gradient-to-b from-indigo-50/80 to-white border-indigo-100'
        }`}>
          {/* Subtle Celebration Badge */}
          <div className="relative inline-block mb-3">
            <div className={`w-16 h-16 rounded-2xl p-0.5 shadow-lg ${
              isFinalUnit
                ? 'bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-500 shadow-amber-500/30'
                : 'bg-gradient-to-tr from-amber-400 via-indigo-500 to-emerald-400 shadow-indigo-500/20'
            }`}>
              <div className={`w-full h-full rounded-[14px] flex items-center justify-center ${
                isDarkMode ? 'bg-slate-950' : 'bg-white'
              }`}>
                {isFinalUnit ? (
                  <GraduationCap className="w-8 h-8 text-amber-500 animate-bounce" />
                ) : (
                  <Trophy className="w-8 h-8 text-amber-500 animate-bounce" />
                )}
              </div>
            </div>
            <Sparkles className="w-5 h-5 text-amber-400 absolute -top-1 -right-1 animate-spin" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {isFinalUnit
                ? (t.capstoneMasteryBadge || 'Course Graduation • All 5 Units Mastered')
                : `Unit ${currentUnitNumber} of ${totalUnits} Complete • Conceptual Mastery`}
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black">
            {isFinalUnit
              ? (t.capstoneMasteryTitle || 'Course Graduation Celebration!')
              : (t.unitCompleteTitle || 'Outstanding Progress!')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
            {isFinalUnit
              ? (t.capstoneMasteryDesc || `Phenomenal achievement! You have mastered all 5 units for "${unitTitle}".`)
              : `You successfully completed the 4-stage learning cycle for Unit ${currentUnitNumber}: "${unitTitle}".`}
          </p>
        </div>

        {/* Prompt Question */}
        <div className="p-6 space-y-4">
          <div className="text-center">
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
              {isFinalUnit
                ? 'Would you like to view your verified certificate or explore another topic?'
                : `Ready to advance to Unit ${nextUnitNumber} of ${totalUnits}?`}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {isFinalUnit
                ? 'Your mastery has been permanently logged in your learning portfolio.'
                : 'Choose your preferred pace: advance ahead, take a break, or review this unit.'}
            </p>
          </div>

          {/* Action Options */}
          <div className="space-y-2.5 pt-1">
            {/* Option 1: Continue to Next Unit OR View Certificate if finished */}
            {isFinalUnit ? (
              <button
                onClick={onViewCertificate || onSwitchTopic}
                className="w-full p-4 rounded-2xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-amber-500/25 transition-all flex items-center justify-between group active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 text-left">
                  <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-sm">
                    📜
                  </span>
                  <div>
                    <div className="font-black text-sm flex items-center gap-1.5">
                      <span>{t.viewCertificate || 'View Verified Mastery Certificate'}</span>
                      <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-semibold">100% Proven</span>
                    </div>
                    <div className="text-[11px] text-amber-100 font-normal">
                      Signed by Ms. Emily &bull; EduMate AI
                    </div>
                  </div>
                </div>
                <Award className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </button>
            ) : (
              <button
                onClick={onContinueToNextUnit}
                className="w-full p-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-between group active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 text-left">
                  <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-sm">
                    🚀
                  </span>
                  <div>
                    <div className="font-black text-sm flex items-center gap-1.5">
                      <span>{continueButtonText}</span>
                      <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-semibold">Recommended</span>
                    </div>
                    <div className="text-[11px] text-indigo-100 font-normal">
                      {nextUnitTitle ? `Next: ${nextUnitTitle}` : `Advance to deeper mechanisms and application`}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            )}

            {/* Option 2: Export Study Summary (PDF / Markdown) */}
            {onExportSummary && (
              <button
                onClick={onExportSummary}
                className={`w-full p-3.5 rounded-2xl border text-xs font-bold transition-all flex items-center justify-between group ${
                  isDarkMode
                    ? 'bg-slate-950 hover:bg-slate-800 border-indigo-500/30 text-indigo-300'
                    : 'bg-indigo-50/60 hover:bg-indigo-100/60 border-indigo-200 text-indigo-900 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3 text-left">
                  <span className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-500 flex items-center justify-center text-sm">
                    📄
                  </span>
                  <div>
                    <div className="font-bold text-xs flex items-center gap-1.5">
                      <span>Export Study Summary (PDF &amp; Notes)</span>
                      <span className="text-[10px] bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded font-bold">New</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                      Download printable cheat sheet, formulas &amp; solved quiz
                    </div>
                  </div>
                </div>
                <Sparkles className="w-4 h-4 text-indigo-500 group-hover:rotate-12 transition-transform" />
              </button>
            )}

            {/* Option 3: Spaced Repetition Flashcards */}
            {onOpenFlashcards && (
              <button
                onClick={onOpenFlashcards}
                className={`w-full p-3.5 rounded-2xl border text-xs font-bold transition-all flex items-center justify-between group ${
                  isDarkMode
                    ? 'bg-slate-950 hover:bg-slate-800 border-amber-500/30 text-amber-300'
                    : 'bg-amber-50/60 hover:bg-amber-100/60 border-amber-200 text-amber-900 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3 text-left">
                  <span className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center text-sm">
                    🎴
                  </span>
                  <div>
                    <div className="font-bold text-xs flex items-center gap-1.5">
                      <span>Practice Spaced Repetition Flashcard</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                      Added to your 24h review deck to guarantee long-term retention
                    </div>
                  </div>
                </div>
                <RotateCcw className="w-4 h-4 text-amber-500 group-hover:rotate-180 transition-transform duration-500" />
              </button>
            )}

            {/* Option 4: Review current Unit */}
            <button
              onClick={onReviewUnit}
              className={`w-full p-3.5 rounded-2xl border text-xs font-bold transition-all flex items-center justify-between ${
                isDarkMode
                  ? 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-200'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-3 text-left">
                <span className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <RotateCcw className="w-4 h-4" />
                </span>
                <div>
                  <div className="font-bold text-xs">{t.reviewUnit || `Review Unit ${currentUnitNumber} Once More`}</div>
                  <div className="text-[11px] text-slate-500 font-normal">
                    Re-hear the teacher's explanation &amp; reinforce your understanding
                  </div>
                </div>
              </div>
              <BookOpen className="w-4 h-4 text-slate-400" />
            </button>

            {/* Option 3: Take a break / Switch Topic */}
            <button
              onClick={onSwitchTopic}
              className={`w-full p-3.5 rounded-2xl border text-xs font-bold transition-all flex items-center justify-between ${
                isDarkMode
                  ? 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-3 text-left">
                <span className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                  <Coffee className="w-4 h-4" />
                </span>
                <div>
                  <div className="font-bold text-xs">{t.takeBreak || 'Take a Break / Switch Topic'}</div>
                  <div className="text-[11px] text-slate-500 font-normal">
                    Save your mastery streak &amp; explore other subjects
                  </div>
                </div>
              </div>
              <Sparkles className="w-4 h-4 text-cyan-500" />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className={`px-6 py-3 border-t text-center text-[11px] text-slate-500 ${
          isDarkMode ? 'border-slate-800 bg-slate-950/60' : 'border-indigo-100 bg-slate-50/60'
        }`}>
          EduMate AI &bull; Personalized learning that respects your pace
        </div>
      </div>
    </div>
  );
};
