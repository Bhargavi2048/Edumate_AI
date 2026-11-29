import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Star,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Award,
  HelpCircle,
  ThumbsUp,
  Flame,
  Brain,
  FileText
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ConceptStep, LanguageMode, LearningStage } from '../types';
import { UI_TRANSLATIONS } from '../utils/translations';
import { saveFlashcardFromConcept } from '../utils/flashcards';

interface StageLearningFlowProps {
  concept: ConceptStep;
  language: LanguageMode;
  isDarkMode: boolean;
  currentStage: LearningStage;
  topicTitle?: string;
  onStageChange: (stage: LearningStage) => void;
  onConceptMastered: (conceptId: string) => void;
  onRequestSimplerExplanation: () => void;
  onCompleteUnit?: () => void;
  onRatingSubmitted?: (rating: number) => void;
  onExportSummary?: () => void;
}

export const StageLearningFlow: React.FC<StageLearningFlowProps> = ({
  concept,
  language,
  isDarkMode,
  currentStage,
  topicTitle,
  onStageChange,
  onConceptMastered,
  onRequestSimplerExplanation,
  onCompleteUnit,
  onRatingSubmitted,
  onExportSummary
}) => {
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasSubmittedTest, setHasSubmittedTest] = useState(false);
  const [isTestCorrect, setIsTestCorrect] = useState(false);

  // Reset internal test and rating states whenever the concept changes (e.g. Advancing to Unit 2)
  useEffect(() => {
    setSelectedRating(null);
    setSelectedOption(null);
    setHasSubmittedTest(false);
    setIsTestCorrect(false);
  }, [concept.id]);

  const title = concept.title[language] || concept.title.en;
  const coreIdea = concept.coreIdea[language] || concept.coreIdea.en;
  const explanation = concept.explanation[language] || concept.explanation.en;
  const analogy = concept.analogy[language] || concept.analogy.en;
  const whyItMatters = concept.whyItMatters[language] || concept.whyItMatters.en;
  const logicTest = concept.logicTest;
  const question = logicTest.question[language] || logicTest.question.en;
  const options = logicTest.options[language] || logicTest.options.en;
  const testExplanation = logicTest.explanation[language] || logicTest.explanation.en;
  const appreciation = concept.appreciation[language] || concept.appreciation.en;

  // Handle Rating Selection
  const handleRate = (rating: number) => {
    setSelectedRating(rating);
    onRatingSubmitted?.(rating);
    if (rating <= 2) {
      // User is confused, offer simpler explanation
      onRequestSimplerExplanation();
    }
  };

  // Handle Logic Test Submission
  const handleSubmitLogicTest = (index: number) => {
    setSelectedOption(index);
    setHasSubmittedTest(true);
    const correct = index === logicTest.correctIndex;
    setIsTestCorrect(correct);

    if (correct) {
      confetti({
        particleCount: 80,
        spread: 75,
        origin: { y: 0.6 }
      });
      // Automatically save logic challenge into 24h Spaced Repetition deck
      try {
        saveFlashcardFromConcept(concept, topicTitle || 'General Topic', language);
      } catch (e) {
        console.error('Failed to auto-save flashcard:', e);
      }
      onConceptMastered(concept.id);
      setTimeout(() => {
        onStageChange('appreciate');
      }, 1000);
    }
  };

  const handleResetTest = () => {
    setSelectedOption(null);
    setHasSubmittedTest(false);
    setIsTestCorrect(false);
  };

  return (
    <div className={`rounded-3xl border shadow-xl overflow-hidden transition-all duration-300 flex flex-col ${
      isDarkMode
        ? 'bg-slate-900/90 border-indigo-500/20 backdrop-blur-xl'
        : 'bg-white border-indigo-100 shadow-indigo-100/50'
    }`}>
      {/* 4-Stage Stepper Header */}
      <div className={`grid grid-cols-4 border-b text-center text-xs font-bold transition-colors ${
        isDarkMode ? 'border-slate-800 bg-slate-950/80' : 'border-indigo-100 bg-slate-50/80'
      }`}>
        <button
          onClick={() => onStageChange('explain')}
          className={`py-3.5 px-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all border-b-2 ${
            currentStage === 'explain'
              ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-indigo-50/30 dark:bg-indigo-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
          }`}
        >
          <span className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px]">1</span>
          <span>{UI_TRANSLATIONS[language]?.stageExplain || '1. Explain'}</span>
        </button>

        <button
          onClick={() => onStageChange('rate')}
          className={`py-3.5 px-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all border-b-2 ${
            currentStage === 'rate'
              ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50/30 dark:bg-amber-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
          }`}
        >
          <span className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center text-[10px]">2</span>
          <span>{UI_TRANSLATIONS[language]?.stageRate || '2. Rate'}</span>
        </button>

        <button
          onClick={() => onStageChange('test')}
          className={`py-3.5 px-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all border-b-2 ${
            currentStage === 'test'
              ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 bg-cyan-50/30 dark:bg-cyan-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
          }`}
        >
          <span className="w-5 h-5 rounded-full bg-cyan-500/20 flex items-center justify-center text-[10px]">3</span>
          <span>{UI_TRANSLATIONS[language]?.stageTest || '3. Logic Test'}</span>
        </button>

        <button
          onClick={() => onStageChange('appreciate')}
          className={`py-3.5 px-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all border-b-2 ${
            currentStage === 'appreciate'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
          }`}
        >
          <span className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-[10px]">4</span>
          <span>{UI_TRANSLATIONS[language]?.stageAppreciate || '4. Appreciate'}</span>
        </button>
      </div>

      {/* Main Stage Content */}
      <div className="p-6">
        {/* STAGE 1: EXPLAIN */}
        {currentStage === 'explain' && (
          <div className="space-y-5 animate-fadeIn">
            <div>
              <span className="text-[11px] font-bold text-indigo-500 uppercase tracking-wider">
                Step-by-Step Breakdown:
              </span>
              <h3 className={`text-xl font-bold mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {title}
              </h3>
            </div>

            {/* Core Idea Box */}
            <div className={`p-4 rounded-2xl border transition-colors ${
              isDarkMode ? 'bg-indigo-950/40 border-indigo-500/30 text-indigo-200' : 'bg-indigo-50/80 border-indigo-200 text-indigo-900'
            }`}>
              <div className="flex items-center gap-2 font-bold text-xs mb-1">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span>Core Concept:</span>
              </div>
              <p className="text-sm leading-relaxed">{coreIdea}</p>
            </div>

            {/* Full Explanation */}
            <div className={`p-4 rounded-2xl border ${
              isDarkMode ? 'bg-slate-950/60 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}>
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Teacher's Walkthrough:</h4>
              <p className="text-sm leading-relaxed">{explanation}</p>
            </div>

            {/* Everyday Analogy */}
            <div className={`p-4 rounded-2xl border ${
              isDarkMode ? 'bg-amber-950/30 border-amber-500/30 text-amber-200' : 'bg-amber-50/80 border-amber-200 text-amber-900'
            }`}>
              <div className="flex items-center gap-2 font-bold text-xs mb-1 text-amber-500">
                <BookOpen className="w-4 h-4" />
                <span>Everyday Analogy:</span>
              </div>
              <p className="text-sm leading-relaxed">{analogy}</p>
            </div>

            {/* Action to proceed to Step 2 (Rating) */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-400">
                {UI_TRANSLATIONS[language]?.understoodPrompt || 'Understood the explanation?'}
              </span>
              <button
                onClick={() => onStageChange('rate')}
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-xl text-xs font-bold shadow-lg transition-all flex items-center gap-2 group"
              >
                <span>{UI_TRANSLATIONS[language]?.proceedToRate || 'Proceed to Rate ➔'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2: RATE UNDERSTANDING */}
        {currentStage === 'rate' && (
          <div className="space-y-6 text-center animate-fadeIn py-2">
            <div>
              <span className="text-[11px] font-bold text-amber-500 uppercase tracking-wider">
                Stage 2: Self-Check & Check-In
              </span>
              <h3 className={`text-xl font-bold mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                How well did you understand this concept?
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Your feedback helps the teacher adapt immediately to your learning pace.
              </p>
            </div>

            {/* 5-Star Rating Buttons */}
            <div className="flex items-center justify-center gap-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => handleRate(star)}
                  className={`p-3 rounded-2xl border transition-all ${
                    selectedRating && selectedRating >= star
                      ? 'bg-amber-400 text-slate-950 border-amber-300 scale-110 shadow-lg shadow-amber-400/25'
                      : isDarkMode
                      ? 'bg-slate-950 border-slate-800 text-slate-500 hover:border-amber-400 hover:text-amber-300'
                      : 'bg-slate-100 border-slate-200 text-slate-400 hover:border-amber-400 hover:text-amber-500'
                  }`}
                  title={`${star} Star`}
                >
                  <Star className="w-7 h-7 fill-current" />
                </button>
              ))}
            </div>

            {/* Detailed Descriptive Choices */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto text-left">
              <button
                onClick={() => handleRate(5)}
                className={`p-3 rounded-2xl border text-xs font-semibold transition-all flex items-center gap-3 ${
                  selectedRating === 5
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                    : isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="text-2xl">🚀</span>
                <div>
                  <div className="font-bold">5 Stars: Crystal Clear!</div>
                  <div className="text-[11px] text-slate-400">I completely understand and I'm ready to test my logic.</div>
                </div>
              </button>

              <button
                onClick={() => handleRate(4)}
                className={`p-3 rounded-2xl border text-xs font-semibold transition-all flex items-center gap-3 ${
                  selectedRating === 4
                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400'
                    : isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="text-2xl">👍</span>
                <div>
                  <div className="font-bold">4 Stars: Mostly Got It</div>
                  <div className="text-[11px] text-slate-400">Ready to put my logic to the test!</div>
                </div>
              </button>

              <button
                onClick={() => handleRate(3)}
                className={`p-3 rounded-2xl border text-xs font-semibold transition-all flex items-center gap-3 ${
                  selectedRating === 3
                    ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                    : isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="text-2xl">🤔</span>
                <div>
                  <div className="font-bold">3 Stars: Somewhat Understood</div>
                  <div className="text-[11px] text-slate-400">A quick real-world example would help.</div>
                </div>
              </button>

              <button
                onClick={() => handleRate(2)}
                className={`p-3 rounded-2xl border text-xs font-semibold transition-all flex items-center gap-3 ${
                  selectedRating === 2
                    ? 'bg-rose-500/20 border-rose-500 text-rose-400'
                    : isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="text-2xl">❓</span>
                <div>
                  <div className="font-bold">1-2 Stars: Need Simpler Words</div>
                  <div className="text-[11px] text-slate-400">Please simplify with an everyday story.</div>
                </div>
              </button>
            </div>

            {/* Next Action */}
            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={() => onStageChange('explain')}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200"
              >
                ← Back to Explanation
              </button>
              <button
                onClick={() => onStageChange('test')}
                className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg transition-all flex items-center gap-2 group"
              >
                <span>Test My Logic Now</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: TEST USER LOGIC */}
        {currentStage === 'test' && (
          <div className="space-y-5 animate-fadeIn">
            <div>
              <span className="text-[11px] font-bold text-cyan-500 uppercase tracking-wider flex items-center gap-1.5">
                <Brain className="w-4 h-4" />
                Stage 3: Logic & Conceptual Application Challenge
              </span>
              <h3 className={`text-base sm:text-lg font-bold mt-1.5 leading-snug ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {question}
              </h3>
            </div>

            {/* Logic Options */}
            <div className="grid grid-cols-1 gap-2.5">
              {options.map((opt, idx) => {
                let btnStyle = isDarkMode
                  ? 'bg-slate-950/80 hover:bg-slate-800 border-slate-800 text-slate-200'
                  : 'bg-slate-50 hover:bg-indigo-50/50 border-slate-200 text-slate-800';

                if (hasSubmittedTest) {
                  if (idx === logicTest.correctIndex) {
                    btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-300 font-bold shadow-md';
                  } else if (idx === selectedOption) {
                    btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-600 dark:text-rose-300';
                  } else {
                    btnStyle = 'opacity-50 border-transparent';
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => !hasSubmittedTest && handleSubmitLogicTest(idx)}
                    disabled={hasSubmittedTest}
                    className={`w-full p-4 rounded-2xl border text-left text-xs font-medium transition-all flex items-center justify-between group ${btnStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[11px] ${
                        isDarkMode ? 'bg-slate-900 text-slate-300' : 'bg-white text-slate-700 shadow-sm'
                      }`}>
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </div>

                    {hasSubmittedTest && idx === logicTest.correctIndex && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    )}
                    {hasSubmittedTest && idx === selectedOption && idx !== logicTest.correctIndex && (
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Logic Feedback Card */}
            {hasSubmittedTest && (
              <div className={`p-4 rounded-2xl border text-xs leading-relaxed ${
                isTestCorrect
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-500/15 border-rose-500/30 text-rose-800 dark:text-rose-200'
              }`}>
                <div className="font-bold mb-1 flex items-center gap-1.5">
                  {isTestCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>Logical Deduction Verified!</span>
                    </>
                  ) : (
                    <>
                      <HelpCircle className="w-4 h-4 text-rose-500" />
                      <span>Not quite right yet – Let's analyze why:</span>
                    </>
                  )}
                </div>
                <p>{testExplanation}</p>

                <div className="mt-3 flex items-center gap-2">
                  {isTestCorrect ? (
                    <button
                      onClick={() => onStageChange('appreciate')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <span>Proceed to Teacher Appreciation</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={handleResetTest}
                        className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold"
                      >
                        Try Question Again
                      </button>
                      <button
                        onClick={() => onStageChange('explain')}
                        className="px-3.5 py-1.5 bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 rounded-xl text-xs font-semibold"
                      >
                        Review Explanation
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STAGE 4: APPRECIATE & REWARD */}
        {currentStage === 'appreciate' && (
          <div className="space-y-6 text-center animate-fadeIn py-4">
            <div className="relative inline-block">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center text-4xl mx-auto mb-2 animate-bounce">
                🏆
              </div>
              <Sparkles className="w-6 h-6 text-amber-400 absolute top-0 right-0 animate-spin" />
            </div>

            <div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                Proof of Real Learning Verified
              </span>
              <h3 className={`text-2xl font-extrabold mt-3 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                Outstanding Achievement!
              </h3>
            </div>

            {/* Teacher's Spoken Verbal Appreciation */}
            <div className={`p-5 rounded-2xl border max-w-lg mx-auto text-left ${
              isDarkMode
                ? 'bg-gradient-to-r from-emerald-950/60 via-slate-900 to-indigo-950/60 border-emerald-500/40 text-emerald-200'
                : 'bg-gradient-to-r from-emerald-50 via-white to-indigo-50 border-emerald-200 text-emerald-900 shadow-lg'
            }`}>
              <div className="flex items-center gap-2 font-bold text-xs mb-1 text-emerald-600 dark:text-emerald-400">
                <Award className="w-4 h-4" />
                <span>Teacher's Personal Praise:</span>
              </div>
              <p className="text-sm leading-relaxed font-medium">"{appreciation}"</p>
            </div>

            {/* Rewards Card */}
            <div className="flex items-center justify-center gap-4 text-xs font-bold">
              <span className="px-4 py-2 rounded-xl bg-amber-500/20 text-amber-500 border border-amber-500/30">
                +150 Learning XP ⚡
              </span>
              <span className="px-4 py-2 rounded-xl bg-rose-500/20 text-rose-500 border border-rose-500/30">
                Streak Maintained 🔥
              </span>
              <span className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-500 border border-cyan-500/30">
                Mastery Badge Unlocked 🎖️
              </span>
            </div>

            {/* Next Lesson Action */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => onStageChange('explain')}
                className="px-4 py-2.5 rounded-xl border text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors"
              >
                {UI_TRANSLATIONS[language]?.reviewExplanation || 'Review Explanation'}
              </button>
              {onExportSummary && (
                <button
                  onClick={onExportSummary}
                  className="px-4 py-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                  title="Export study summary notes as PDF or Markdown"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Export Summary</span>
                </button>
              )}
              {onCompleteUnit && (
                <button
                  onClick={onCompleteUnit}
                  className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-xl text-xs font-bold shadow-lg transition-all flex items-center gap-2 group"
                >
                  <span>{UI_TRANSLATIONS[language]?.continueToUnit2 || 'Continue to Next Unit?'}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
