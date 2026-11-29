import React, { useState, useEffect } from 'react';
import {
  Layers,
  RotateCw,
  Volume2,
  VolumeX,
  X,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  HelpCircle,
  ExternalLink,
  Sparkles,
  GraduationCap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CurriculumTopic, LanguageMode } from '../types';
import {
  FlashcardItem,
  getStoredFlashcards,
  getDueFlashcards,
  reviewFlashcard,
  ReviewRating,
  generateFlashcardsFromTopic,
  generateFlashcardsFromAllTopics
} from '../utils/flashcards';
import { speechEngine } from '../utils/speech';

interface FlashcardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  preferredLanguage: LanguageMode;
  studentName?: string;
  currentTopic?: CurriculumTopic;
  allTopics?: CurriculumTopic[];
  currentConceptIndex?: number;
  onSelectTopic?: (topicId: string) => void;
  onSelectConceptIndex?: (index: number) => void;
}

export const FlashcardsModal: React.FC<FlashcardsModalProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  preferredLanguage,
  studentName = 'Student',
  currentTopic,
  allTopics = [],
  currentConceptIndex = 0,
  onSelectTopic,
  onSelectConceptIndex
}) => {
  // Tabs: 'current' (Active Lesson & Concepts) | 'due' (24h Review) | 'all' (Master Deck)
  const [activeTab, setActiveTab] = useState<'current' | 'due' | 'all'>('current');
  
  // Topic selection (defaults to active topic)
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    currentTopic?.id || (allTopics.length > 0 ? allTopics[0].id : '')
  );

  // Concept selection: 'all' or specific concept index (0, 1, 2, 3, 4)
  const [selectedConceptFilter, setSelectedConceptFilter] = useState<'all' | number>(
    currentConceptIndex !== undefined ? currentConceptIndex : 'all'
  );

  const [cards, setCards] = useState<FlashcardItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Sync with currentTopic / currentConceptIndex when modal opens or props change
  useEffect(() => {
    if (isOpen) {
      if (currentTopic?.id) {
        setSelectedTopicId(currentTopic.id);
      }
      if (currentConceptIndex !== undefined) {
        setSelectedConceptFilter(currentConceptIndex);
      }
    }
  }, [isOpen, currentTopic?.id, currentConceptIndex]);

  // Sync speech engine
  useEffect(() => {
    const unsub = speechEngine.onSpeakingChange(speaking => {
      setIsSpeaking(speaking);
    });
    return unsub;
  }, []);

  // Compute active chosen topic object
  const activeChosenTopic = allTopics.find(t => t.id === selectedTopicId) || currentTopic || allTopics[0];

  // Refresh and filter cards whenever selection, tab, or language changes
  useEffect(() => {
    if (!isOpen) return;

    let loadedCards: FlashcardItem[] = [];

    if (activeTab === 'current') {
      if (activeChosenTopic) {
        const topicCards = generateFlashcardsFromTopic(activeChosenTopic, preferredLanguage);
        if (selectedConceptFilter === 'all') {
          loadedCards = topicCards;
        } else {
          loadedCards = topicCards.filter(c => c.conceptIndex === selectedConceptFilter);
          // Fallback if index not matched
          if (loadedCards.length === 0 && topicCards.length > 0) {
            loadedCards = topicCards;
          }
        }
      }
    } else if (activeTab === 'due') {
      loadedCards = getDueFlashcards();
    } else {
      // 'all'
      if (allTopics.length > 0) {
        loadedCards = generateFlashcardsFromAllTopics(allTopics, preferredLanguage);
      } else {
        loadedCards = getStoredFlashcards();
      }
    }

    setCards(loadedCards);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [isOpen, activeTab, selectedTopicId, selectedConceptFilter, preferredLanguage, activeChosenTopic, allTopics]);

  if (!isOpen) return null;

  const currentCard = cards[currentIndex];
  const totalCards = cards.length;
  const dueCount = getDueFlashcards().length;

  const handleFlip = () => {
    speechEngine.stop();
    setIsFlipped(!isFlipped);
  };

  const handleRate = (rating: ReviewRating) => {
    if (!currentCard) return;

    speechEngine.stop();
    reviewFlashcard(currentCard, rating);
    setReviewedCount(prev => prev + 1);

    if (rating === 'good' || rating === 'easy') {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });
    }

    // Move to next card or wrap
    setIsFlipped(false);
    if (currentIndex + 1 < cards.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Completed batch - reload
      if (activeTab === 'due') {
        const remainingDue = getDueFlashcards();
        setCards(remainingDue);
        setCurrentIndex(0);
      } else {
        setCurrentIndex(0);
      }
    }
  };

  const handleReadAloud = (text: string) => {
    if (isSpeaking) {
      speechEngine.stop();
    } else {
      speechEngine.speak(text, currentCard?.language || preferredLanguage);
    }
  };

  const handleTopicChange = (newTopicId: string) => {
    setSelectedTopicId(newTopicId);
    setSelectedConceptFilter('all');
    if (onSelectTopic) {
      onSelectTopic(newTopicId);
    }
  };

  const handleConceptChange = (conceptIdx: 'all' | number) => {
    setSelectedConceptFilter(conceptIdx);
    if (typeof conceptIdx === 'number' && onSelectConceptIndex) {
      onSelectConceptIndex(conceptIdx);
    }
  };

  // Get localized topic title
  const getTopicTitle = (topic?: CurriculumTopic) => {
    if (!topic) return 'Lesson';
    return topic.title?.[preferredLanguage] || topic.title?.en || topic.subject || 'Lesson';
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 md:p-4 animate-fadeIn">
      <div className={`w-full max-w-2xl max-h-[94vh] rounded-3xl border shadow-2xl flex flex-col overflow-hidden transition-all ${
        isDarkMode ? 'bg-slate-900 border-indigo-500/30 text-white' : 'bg-white border-indigo-100 text-slate-900 shadow-indigo-100/50'
      }`}>
        {/* Header */}
        <div className={`p-4 md:p-5 border-b flex items-center justify-between transition-colors ${
          isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-gradient-to-r from-indigo-50/80 via-white to-indigo-50/80 border-indigo-100'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-indigo-600 to-cyan-400 p-0.5 shadow-md">
              <div className={`w-full h-full rounded-[14px] flex items-center justify-center ${
                isDarkMode ? 'bg-slate-950 text-indigo-400' : 'bg-white text-indigo-600'
              }`}>
                <Layers className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-black text-sm md:text-base">Spaced Repetition Flashcards</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  Adaptive Deck
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Dynamically generated for your chosen lesson &amp; concept
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              speechEngine.stop();
              onClose();
            }}
            className="p-2 rounded-2xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector & Stats Bar */}
        <div className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 text-xs transition-colors ${
          isDarkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-indigo-50'
        }`}>
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-200/60 dark:bg-slate-800/80">
            <button
              onClick={() => setActiveTab('current')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 ${
                activeTab === 'current'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-indigo-600'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Current Lesson</span>
            </button>

            <button
              onClick={() => setActiveTab('due')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 ${
                activeTab === 'due'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-indigo-600'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Due (24h)</span>
              {dueCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-400 text-slate-900 font-extrabold">
                  {dueCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 ${
                activeTab === 'all'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-indigo-600'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Lessons Deck</span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
            {totalCards > 0 && (
              <span>Card {currentIndex + 1} of {totalCards}</span>
            )}
            {reviewedCount > 0 && (
              <span className="text-emerald-500 font-bold">✓ {reviewedCount} reviewed</span>
            )}
          </div>
        </div>

        {/* Dynamic Lesson & Concept Selectors */}
        <div className={`p-3 md:px-5 border-b space-y-2.5 transition-colors ${
          isDarkMode ? 'bg-slate-950/20 border-slate-800' : 'bg-indigo-50/30 border-indigo-100/60'
        }`}>
          {/* Row 1: Lesson / Topic Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                Lesson:
              </span>
              <select
                value={selectedTopicId}
                onChange={(e) => handleTopicChange(e.target.value)}
                className={`text-xs font-bold py-1.5 px-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                  isDarkMode
                    ? 'bg-slate-800 border-slate-700 text-white'
                    : 'bg-white border-slate-200 text-slate-800 shadow-sm'
                }`}
              >
                {allTopics.map(t => (
                  <option key={t.id} value={t.id}>
                    {getTopicTitle(t)} {t.id === currentTopic?.id ? '(Active)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {currentCard?.topicTitle && (
              <span className="text-[11px] font-medium text-slate-400">
                {activeChosenTopic?.badge ? `${activeChosenTopic.badge} • ` : ''}{activeChosenTopic?.subject}
              </span>
            )}
          </div>

          {/* Row 2: Concept / Unit Filter Pills */}
          {activeTab === 'current' && activeChosenTopic && Array.isArray(activeChosenTopic.concepts) && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 no-scrollbar">
              <span className="text-[11px] font-bold text-slate-400 whitespace-nowrap mr-1">
                Concept:
              </span>

              <button
                onClick={() => handleConceptChange('all')}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedConceptFilter === 'all'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                All Units ({activeChosenTopic.concepts.length})
              </button>

              {activeChosenTopic.concepts.map((concept, idx) => {
                const isSelected = selectedConceptFilter === idx;
                const conceptTitle = concept.title?.[preferredLanguage] || concept.title?.en || `Unit ${idx + 1}`;
                return (
                  <button
                    key={concept.id}
                    onClick={() => handleConceptChange(idx)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1 ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-sm font-bold ring-2 ring-indigo-400/30'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                    title={conceptTitle}
                  >
                    <span>Unit {idx + 1}</span>
                    <span className="max-w-[110px] truncate text-[10px] opacity-80">
                      {conceptTitle.replace(/^(Unit\s*\d+:?\s*)/i, '')}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Main Flashcard Container */}
        <div className="flex-1 p-4 md:p-6 overflow-y-auto flex flex-col items-center justify-center min-h-[350px]">
          {totalCards === 0 ? (
            /* Empty State */
            <div className="text-center py-8 space-y-4 max-w-sm">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center text-3xl mx-auto">
                🎉
              </div>
              <h4 className="font-extrabold text-base md:text-lg">
                {activeTab === 'due' ? 'No Due Cards Right Now!' : 'No Flashcards Available'}
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                {activeTab === 'due'
                  ? 'All spaced repetition cards are up to date! Switch to "Current Lesson" to practice the concepts from your current topic anytime.'
                  : 'Select any lesson or unit above to dynamically practice its key concepts and logic challenges.'}
              </p>
              <button
                onClick={() => {
                  setActiveTab('current');
                  setSelectedConceptFilter('all');
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md transition-all inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Practice Current Lesson Cards
              </button>
            </div>
          ) : (
            /* Interactive 3D Flip Card */
            <div className="w-full flex flex-col items-center">
              <div
                onClick={handleFlip}
                className="w-full cursor-pointer transition-all duration-300 transform perspective-1000 group select-none"
              >
                <div
                  className={`relative w-full min-h-[300px] rounded-3xl p-6 border shadow-xl flex flex-col justify-between transition-all duration-500 ${
                    isFlipped
                      ? isDarkMode
                        ? 'bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border-indigo-500/50 shadow-indigo-950/50'
                        : 'bg-gradient-to-br from-indigo-50/70 via-white to-cyan-50/70 border-indigo-200 shadow-indigo-100/60'
                      : isDarkMode
                      ? 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      : 'bg-white border-slate-200 hover:border-indigo-200 shadow-sm'
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-2 border-b pb-3 mb-3 border-slate-200/60 dark:border-slate-800">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <span className="text-[10px] uppercase font-black px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 whitespace-nowrap">
                        {currentCard.topicTitle}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500 truncate max-w-[220px]">
                        {currentCard.conceptTitle}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReadAloud(isFlipped ? currentCard.answer : currentCard.question);
                        }}
                        className={`p-1.5 rounded-xl border transition-colors ${
                          isSpeaking
                            ? 'bg-rose-500 text-white border-rose-500 animate-pulse'
                            : 'text-slate-400 hover:text-indigo-600 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        title={isSpeaking ? 'Stop voice' : 'Listen with Speech'}
                      >
                        {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      </button>

                      <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1 pl-1">
                        <RotateCw className="w-3 h-3 group-hover:rotate-180 transition-transform duration-500 text-indigo-500" />
                        {isFlipped ? 'Back' : 'Front'}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="my-auto py-2">
                    {!isFlipped ? (
                      /* FRONT: Challenge Prompt */
                      <div className="space-y-3">
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[11px] font-bold">
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>Recall Challenge</span>
                        </div>
                        <h4 className="text-base md:text-lg font-bold leading-relaxed text-slate-900 dark:text-slate-100">
                          {currentCard.question}
                        </h4>
                      </div>
                    ) : (
                      /* BACK: Solution, Formula, and Mental Model */
                      <div className="space-y-3 text-left animate-fadeIn">
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Verified Solution</span>
                        </div>
                        <h4 className="text-sm md:text-base font-extrabold text-emerald-600 dark:text-emerald-400 leading-snug">
                          {currentCard.answer}
                        </h4>

                        {/* Formula or Core Rule */}
                        {currentCard.formulaOrRule && (
                          <div className="p-2.5 rounded-xl bg-slate-950 font-mono text-[11px] text-cyan-300 border border-slate-800">
                            {currentCard.formulaOrRule}
                          </div>
                        )}

                        {/* Analogy Callout */}
                        {currentCard.analogy && (
                          <p className="text-xs text-amber-600 dark:text-amber-300 italic bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
                            💡 <strong>Analogy:</strong> "{currentCard.analogy}"
                          </p>
                        )}

                        {/* Detailed Explanation */}
                        {currentCard.explanation && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {currentCard.explanation}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Footer Hint */}
                  <div className="border-t pt-3 mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      {isFlipped
                        ? 'Rate difficulty below to schedule next review'
                        : 'Click anywhere on card to reveal answer'}
                    </span>
                    <span className="font-mono text-[10px]">
                      Interval: {currentCard.intervalDays}d
                    </span>
                  </div>
                </div>
              </div>

              {/* Leitner Rating Actions (Available once flipped) */}
              {isFlipped ? (
                <div className="w-full mt-4 flex items-center justify-between gap-2 animate-fadeIn">
                  <button
                    onClick={() => handleRate('again')}
                    className="flex-1 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold transition-all active:scale-95 flex flex-col items-center"
                    title="Repeat today (Interval reset)"
                  >
                    <span>Again</span>
                    <span className="text-[10px] font-normal opacity-75">&lt; 1 day</span>
                  </button>

                  <button
                    onClick={() => handleRate('hard')}
                    className="flex-1 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold transition-all active:scale-95 flex flex-col items-center"
                    title="Review soon (+1 day)"
                  >
                    <span>Hard</span>
                    <span className="text-[10px] font-normal opacity-75">+1 day</span>
                  </button>

                  <button
                    onClick={() => handleRate('good')}
                    className="flex-1 py-2.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 text-xs font-bold transition-all active:scale-95 flex flex-col items-center"
                    title="Solid recall (+3 days)"
                  >
                    <span>Good</span>
                    <span className="text-[10px] font-normal opacity-75">+3 days</span>
                  </button>

                  <button
                    onClick={() => handleRate('easy')}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold transition-all active:scale-95 flex flex-col items-center"
                    title="Mastered (+7 days)"
                  >
                    <span>Easy</span>
                    <span className="text-[10px] font-normal opacity-75">+7 days</span>
                  </button>
                </div>
              ) : (
                <div className="w-full mt-4 flex items-center justify-center">
                  <button
                    onClick={handleFlip}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Flip to Reveal Answer</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className={`p-4 border-t flex items-center justify-between text-xs transition-colors ${
          isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-indigo-100'
        }`}>
          <div className="flex items-center gap-1">
            <button
              disabled={currentIndex === 0}
              onClick={() => {
                speechEngine.stop();
                setIsFlipped(false);
                setCurrentIndex(prev => Math.max(0, prev - 1));
              }}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-30 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={currentIndex + 1 >= totalCards}
              onClick={() => {
                speechEngine.stop();
                setIsFlipped(false);
                setCurrentIndex(prev => Math.min(totalCards - 1, prev + 1));
              }}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-30 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <span className="text-[11px] text-slate-400 hidden sm:inline">
            Flashcards dynamically match your selected lesson &amp; unit
          </span>

          <button
            onClick={() => {
              speechEngine.stop();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-bold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
