import React, { useState, useEffect } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  VolumeX,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  BookOpen,
  MessageSquare,
  Bot,
  User,
  Zap,
  ArrowRight
} from 'lucide-react';
import { LanguageMode } from '../types';
import { speechEngine } from '../utils/speech';
import { askGeminiDoubt, hasConfiguredApiKey, DoubtResolutionResult } from '../utils/gemini';

export interface AskedDoubtItem {
  id: string;
  question: string;
  answer: string;
  source: 'gemini_api' | 'socratic_engine';
  timestamp: string;
  conceptTitle: string;
}

interface LessonDoubtStationProps {
  currentTopicTitle: string;
  currentConceptTitle: string;
  preferredLanguage: LanguageMode;
  isDarkMode: boolean;
  studentName?: string;
  onDoubtSubmitted?: (question: string, answer: string) => void;
}

export const LessonDoubtStation: React.FC<LessonDoubtStationProps> = ({
  currentTopicTitle,
  currentConceptTitle,
  preferredLanguage,
  isDarkMode,
  studentName = 'Student',
  onDoubtSubmitted
}) => {
  const [doubtText, setDoubtText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeDoubt, setActiveDoubt] = useState<AskedDoubtItem | null>(null);
  const [doubtsHistory, setDoubtsHistory] = useState<AskedDoubtItem[]>([]);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(hasConfiguredApiKey());

  // Listen to speech engine talking state
  useEffect(() => {
    const unsub = speechEngine.onSpeakingChange(speaking => {
      if (!speaking) {
        setIsPlayingAudio(false);
      }
    });
    return unsub;
  }, []);

  // Update API key status
  useEffect(() => {
    setHasApiKey(hasConfiguredApiKey());
  }, []);

  const localizedStrings: Record<
    LanguageMode,
    {
      heading: string;
      subheading: string;
      placeholder: string;
      btn: string;
      analyzingText: string;
      answerHeading: string;
      listenBtn: string;
      stopAudioBtn: string;
      followUpBtn: string;
      historyTitle: string;
      clearBtn: string;
      apiActiveBadge: string;
      offlineBadge: string;
    }
  > = {
    en: {
      heading: `Have a Doubt about "${currentConceptTitle}"?`,
      subheading: 'Ask Ms. Emily anytime — powered independently by Google Gemini AI',
      placeholder: `Ask any question about ${currentConceptTitle} (e.g. "Why does this happen in everyday life?")...`,
      btn: 'Ask Doubt',
      analyzingText: 'Ms. Emily is analyzing your question with Google Gemini API...',
      answerHeading: "Ms. Emily's Explanation",
      listenBtn: 'Listen to Explanation',
      stopAudioBtn: 'Stop Audio',
      followUpBtn: 'Ask Follow-up',
      historyTitle: 'Resolved Doubts in this Unit',
      clearBtn: 'Clear',
      apiActiveBadge: 'Gemini 1.5 Flash Connected',
      offlineBadge: 'Socratic Intuition Mode'
    },
    ta: {
      heading: `"${currentConceptTitle}" பற்றி சந்தேகம் உள்ளதா?`,
      subheading: 'ஆசிரியை எமிலியிடம் கேளுங்கள் — ஜெமினி AI மூலம் உடனடியாக பதில் கிடைக்கும்',
      placeholder: `உங்கள் சந்தேகத்தை இங்கே தட்டச்சு செய்யவும்...`,
      btn: 'கேள்வி கேள்',
      analyzingText: 'ஜெமினி AI உங்கள் கேள்விக்கான விளக்கத்தைத் தயாரிக்கிறது...',
      answerHeading: 'ஆசிரியை எமிலியின் விளக்கம்',
      listenBtn: 'விளக்கத்தைக் கேட்கவும்',
      stopAudioBtn: 'நிறுத்து',
      followUpBtn: 'தொடர் கேள்வி கேட்க',
      historyTitle: 'தீர்க்கப்பட்ட சந்தேகங்கள்',
      clearBtn: 'நீக்கு',
      apiActiveBadge: 'ஜெமினி AI நேரலை',
      offlineBadge: 'சுய விளக்க முறை'
    },
    hi: {
      heading: `"${currentConceptTitle}" पर कोई संदेह या प्रश्न है?`,
      subheading: 'सुश्री एमिली से पूछें — गूगल जेमिनी AI द्वारा संचालित',
      placeholder: `यहाँ अपना प्रश्न या संदेह लिखें...`,
      btn: 'प्रश्न पूछें',
      analyzingText: 'गूगल जेमिनी AI आपके प्रश्न का विश्लेषण कर रहा है...',
      answerHeading: 'सुश्री एमिली की व्याख्या',
      listenBtn: 'उत्तर सुनें',
      stopAudioBtn: 'रोकें',
      followUpBtn: 'अगला प्रश्न पूछें',
      historyTitle: 'इस पाठ के हल किए गए संदेह',
      clearBtn: 'हटाएँ',
      apiActiveBadge: 'जेमिनी AI सक्रिय',
      offlineBadge: 'सोक्रेटिक व्याख्या'
    },
    es: {
      heading: `¿Tienes alguna duda sobre "${currentConceptTitle}"?`,
      subheading: 'Pregunta a Emily — impulsado independientemente por Gemini AI',
      placeholder: `Escribe tu pregunta sobre la lección...`,
      btn: 'Preguntar',
      analyzingText: 'Gemini AI está analizando tu pregunta...',
      answerHeading: 'Explicación de la Profesora Emily',
      listenBtn: 'Escuchar',
      stopAudioBtn: 'Detener',
      followUpBtn: 'Pregunta de seguimiento',
      historyTitle: 'Dudas resueltas en esta unidad',
      clearBtn: 'Borrar',
      apiActiveBadge: 'Gemini AI Conectado',
      offlineBadge: 'Modo Socrático'
    },
    fr: {
      heading: `Une question sur "${currentConceptTitle}"?`,
      subheading: 'Demandez à Mme Emily — propulsé par Gemini AI',
      placeholder: `Posez votre question sur cette leçon...`,
      btn: 'Poser',
      analyzingText: 'Gemini AI analyse votre question...',
      answerHeading: 'Explication de Mme Emily',
      listenBtn: 'Écouter',
      stopAudioBtn: 'Arrêter',
      followUpBtn: 'Question suivante',
      historyTitle: 'Questions résolues',
      clearBtn: 'Effacer',
      apiActiveBadge: 'Gemini AI Connecté',
      offlineBadge: 'Mode Socratique'
    },
    te: {
      heading: `"${currentConceptTitle}" పై ఏమైనా సందేహం ఉందా?`,
      subheading: 'ఉపాధ్యాయురాలు ఎమిలీని అడగండి — జెమిని AI ఆధారిత సమాధానం',
      placeholder: `మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి...`,
      btn: 'అడగండి',
      analyzingText: 'జెమిని AI మీ ప్రశ్నకు సమాధానాన్ని సిద్ధం చేస్తోంది...',
      answerHeading: 'టీచర్ ఎమిలీ వివరణ',
      listenBtn: 'వినండి',
      stopAudioBtn: 'ఆపండి',
      followUpBtn: 'మరొక ప్రశ్న అడగండి',
      historyTitle: 'పరిష్కరించబడిన సందేహాలు',
      clearBtn: 'క్లియర్',
      apiActiveBadge: 'జెమిని AI అనుసంధానించబడింది',
      offlineBadge: 'సోక్రటీస్ పద్ధతి'
    }
  };

  const localizedChips: Record<LanguageMode, string[]> = {
    en: [
      'Why is this step essential in real life? 🌍',
      'Can you explain with another simple analogy? 💡',
      'What is the most common exam trap here? ⚠️',
      'How do the formula variables balance out? 🔢'
    ],
    ta: [
      'நடைமுறை வாழ்க்கையில் இது ஏன் அவசியமானது? 🌍',
      'மற்றொரு எளிய உதாரணம் தர முடியுமா? 💡',
      'தேர்வுகளில் பொதுவாக செய்யும் தவறு என்ன? ⚠️',
      'சூத்திரத்தின் மாறிகள் எவ்வாறு சமநிலை பெறுகின்றன? 🔢'
    ],
    hi: [
      'दैनिक जीवन में यह सिद्धांत क्यों आवश्यक है? 🌍',
      'क्या आप एक और सरल उदाहरण दे सकती हैं? 💡',
      'परीक्षा में छात्र सबसे आम गलती क्या करते हैं? ⚠️',
      'सूत्र के चर किस प्रकार संतुलित होते हैं? 🔢'
    ],
    es: [
      '¿Por qué es esencial este paso en la práctica? 🌍',
      '¿Puedes explicar con otra analogía cotidiana? 💡',
      '¿Cuál es la trampa más común en los exámenes? ⚠️',
      '¿Cómo se equilibran las variables de la fórmula? 🔢'
    ],
    fr: [
      'Pourquoi cette étape est-elle essentielle en pratique? 🌍',
      'Pouvez-vous expliquer avec une autre analogie? 💡',
      'Quel est le piège le plus fréquent aux examens? ⚠️',
      'Comment s\'équilibrent les variables de la formule? 🔢'
    ],
    te: [
      'నిజ జీవితంలో ఈ సూత్రం ఎందుకు ముఖ్యం? 🌍',
      'మరొక సులభమైన ఉదాహరణ చెప్పగలరా? 💡',
      'పరీక్షలలో ఎక్కువగా చేసే పొరపాటు ఏమిటి? ⚠️',
      'సూత్రంలోని వేరియబుల్స్ ఎలా సమతుల్యమవుతాయి? 🔢'
    ]
  };

  const t = localizedStrings[preferredLanguage] || localizedStrings.en;
  const chips = localizedChips[preferredLanguage] || localizedChips.en;

  const handleAskDoubt = async (questionToAsk: string) => {
    const q = questionToAsk.trim();
    if (!q || isAnalyzing) return;

    setIsAnalyzing(true);
    setDoubtText('');

    try {
      // 1. Fetch AI response directly via askGeminiDoubt
      const result: DoubtResolutionResult = await askGeminiDoubt({
        question: q,
        topicTitle: currentTopicTitle,
        conceptTitle: currentConceptTitle,
        language: preferredLanguage,
        studentName
      });

      const newDoubt: AskedDoubtItem = {
        id: 'doubt-' + Date.now(),
        question: q,
        answer: result.answer,
        source: result.source,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        conceptTitle: currentConceptTitle
      };

      // 2. Save into independent local history
      setActiveDoubt(newDoubt);
      setDoubtsHistory(prev => [newDoubt, ...prev]);

      // 3. Notify parent app (XP reward, monitoring board boost)
      onDoubtSubmitted?.(q, result.answer);

      // 4. Speak response in Ms. Emily's voice
      speechEngine.stopSpeaking();
      setIsPlayingAudio(true);
      speechEngine.speak(result.answer, preferredLanguage, () => {
        setIsPlayingAudio(false);
      });
    } catch (err: any) {
      console.error('Failed to resolve doubt:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleAudio = (text: string) => {
    if (isPlayingAudio) {
      speechEngine.stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      speechEngine.stopSpeaking();
      setIsPlayingAudio(true);
      speechEngine.speak(text, preferredLanguage, () => {
        setIsPlayingAudio(false);
      });
    }
  };

  const toggleListening = () => {
    if (isListening) {
      speechEngine.stopListening();
      setIsListening(false);
    } else {
      setIsListening(true);
      speechEngine.startListening(
        preferredLanguage,
        (transcript, isFinal) => {
          setDoubtText(transcript);
          if (isFinal) {
            setIsListening(false);
            handleAskDoubt(transcript);
          }
        },
        () => setIsListening(false),
        () => setIsListening(false)
      );
    }
  };

  return (
    <div
      className={`rounded-3xl border shadow-xl overflow-hidden transition-all duration-300 ${
        isDarkMode
          ? 'bg-slate-900/95 border-indigo-500/30 shadow-indigo-950/40'
          : 'bg-white border-indigo-100 shadow-indigo-100/50'
      }`}
    >
      {/* Header */}
      <div
        className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 transition-colors ${
          isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-gradient-to-r from-indigo-50/80 via-white to-indigo-50/80 border-indigo-100'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-amber-400 via-indigo-600 to-cyan-400 p-0.5 shadow-md shrink-0">
            <div className={`w-full h-full rounded-[14px] flex items-center justify-center ${
              isDarkMode ? 'bg-slate-950 text-indigo-400' : 'bg-white text-indigo-600'
            }`}>
              <HelpCircle className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className={`text-xs md:text-sm font-black flex items-center gap-2 ${
              isDarkMode ? 'text-white' : 'text-slate-900'
            }`}>
              <span>{t.heading}</span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {t.subheading}
            </p>
          </div>
        </div>

        {/* AI Solver Status Badge */}
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            <span>AI Socratic Solver</span>
          </span>

          {doubtsHistory.length > 0 && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              {doubtsHistory.length} solved
            </span>
          )}
        </div>
      </div>

      {/* Suggested Quick Question Chips */}
      <div
        className={`px-4 py-2 border-b flex items-center gap-1.5 overflow-x-auto scrollbar-none transition-colors ${
          isDarkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50/60 border-indigo-50'
        }`}
      >
        <span className="text-[10px] uppercase font-bold text-slate-400 shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" />
          Quick Ask:
        </span>
        {chips.map((chip, idx) => (
          <button
            key={idx}
            disabled={isAnalyzing}
            onClick={() => handleAskDoubt(chip)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-all border disabled:opacity-50 ${
              isDarkMode
                ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white hover:border-indigo-500/40'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 shadow-sm'
            }`}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Active Doubt Resolution Card (Independent Display) */}
      {isAnalyzing && (
        <div className="p-4 border-b border-indigo-500/20 animate-fadeIn">
          <div className={`p-4 rounded-2xl border flex items-center gap-3.5 ${
            isDarkMode ? 'bg-indigo-950/40 border-indigo-500/30 text-indigo-200' : 'bg-indigo-50/80 border-indigo-200 text-indigo-900'
          }`}>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-400 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-md animate-spin">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold animate-pulse">{t.analyzingText}</p>
              <p className="text-[10px] opacity-75 mt-0.5">Synthesizing pedagogical explanation in chosen language...</p>
            </div>
          </div>
        </div>
      )}

      {activeDoubt && !isAnalyzing && (
        <div className="p-4 sm:p-5 border-b border-indigo-500/20 animate-fadeIn">
          <div
            className={`rounded-2xl border p-4 shadow-md transition-all ${
              isDarkMode
                ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/40 border-indigo-500/30'
                : 'bg-gradient-to-br from-indigo-50/40 via-white to-cyan-50/30 border-indigo-100 shadow-indigo-100/40'
            }`}
          >
            {/* Student's Question */}
            <div className="flex items-start gap-2.5 pb-3 border-b border-slate-200/60 dark:border-slate-800/80">
              <div className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Student Question &bull; {activeDoubt.timestamp}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    +35 XP Earned
                  </span>
                </div>
                <p className={`text-xs sm:text-sm font-bold mt-0.5 ${
                  isDarkMode ? 'text-white' : 'text-slate-900'
                }`}>
                  "{activeDoubt.question}"
                </p>
              </div>
            </div>

            {/* Ms. Emily's AI Answer */}
            <div className="pt-3 flex items-start gap-2.5">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-amber-400 to-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">
                      {t.answerHeading}
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {activeDoubt.source === 'gemini_api' ? 'Gemini 1.5 Flash' : 'Socratic Engine'}
                    </span>
                  </div>
                </div>

                <div className={`text-xs leading-relaxed whitespace-pre-line ${
                  isDarkMode ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  {activeDoubt.answer}
                </div>

                {/* Actions: Audio Replay, Follow-up */}
                <div className="mt-3.5 pt-2.5 border-t border-slate-200/60 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => toggleAudio(activeDoubt.answer)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      isPlayingAudio
                        ? 'bg-rose-500 text-white border-rose-400 shadow-md animate-pulse'
                        : isDarkMode
                        ? 'bg-slate-900 hover:bg-slate-800 border-indigo-500/30 text-indigo-300'
                        : 'bg-white hover:bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                    }`}
                  >
                    {isPlayingAudio ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>{t.stopAudioBtn}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{t.listenBtn}</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setDoubtText(`Can you explain another real-world application of this?`);
                      }}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-xl transition-colors ${
                        isDarkMode
                          ? 'text-slate-400 hover:text-white bg-slate-900/60'
                          : 'text-slate-600 hover:text-indigo-600 bg-slate-100'
                      }`}
                    >
                      {t.followUpBtn} &rarr;
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History Tabs (If student has multiple solved doubts in this unit) */}
      {doubtsHistory.length > 1 && (
        <div
          className={`px-4 py-2 border-b flex items-center justify-between gap-2 text-xs transition-colors ${
            isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50/80 border-indigo-50'
          }`}
        >
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
            <span className="text-[10px] font-bold text-slate-400 shrink-0">
              {t.historyTitle}:
            </span>
            {doubtsHistory.map(item => {
              const isActive = activeDoubt?.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveDoubt(item)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all border ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                      : isDarkMode
                      ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  "{item.question.slice(0, 28)}..."
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              setDoubtsHistory([]);
              setActiveDoubt(null);
            }}
            className="text-[10px] font-bold text-slate-400 hover:text-rose-500 transition-colors shrink-0"
          >
            {t.clearBtn}
          </button>
        </div>
      )}

      {/* Input Row */}
      <div className="p-3.5 flex items-center gap-2">
        {/* Voice Dictation Mic Button */}
        <button
          onClick={toggleListening}
          disabled={isAnalyzing}
          className={`p-2.5 rounded-xl border transition-all ${
            isListening
              ? 'bg-rose-500 text-white border-rose-400 shadow-md animate-pulse'
              : 'bg-indigo-500/10 hover:bg-indigo-500/20 border-indigo-500/20 text-indigo-600 dark:text-indigo-400'
          }`}
          title="Speak Doubt (Voice Input)"
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        {/* Text Input */}
        <input
          type="text"
          value={doubtText}
          onChange={e => setDoubtText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAskDoubt(doubtText)}
          disabled={isAnalyzing}
          placeholder={t.placeholder}
          className={`flex-1 text-xs rounded-xl px-4 py-2.5 border focus:outline-none transition-colors ${
            isDarkMode
              ? 'bg-slate-950 border-slate-800 text-white focus:border-indigo-500 placeholder-slate-500'
              : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-indigo-500 placeholder-slate-400'
          }`}
        />

        {/* Submit Button */}
        <button
          onClick={() => handleAskDoubt(doubtText)}
          disabled={!doubtText.trim() || isAnalyzing}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-40 text-white font-bold text-xs shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5 active:scale-95 whitespace-nowrap"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{t.btn}</span>
        </button>
      </div>
    </div>
  );
};
