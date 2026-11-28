import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Mic,
  Volume2,
  VolumeX,
  Sparkles,
  Languages,
  Bot,
  User,
  GraduationCap,
  RotateCcw
} from 'lucide-react';
import { LanguageMode, ChatMessage } from '../types';
import { speechEngine } from '../utils/speech';
import { askGeminiChat, hasConfiguredApiKey, getStoredApiKey } from '../utils/gemini';

interface FloatingChatbotProps {
  preferredLanguage: LanguageMode;
  onLanguageChange: (lang: LanguageMode) => void;
  currentTopicTitle?: string;
  currentConceptTitle?: string;
  isDarkMode: boolean;
  studentName: string;
  onDoubtResolved?: () => void;
  onOpenApiKeySettings?: () => void;
}

export const FloatingChatbot: React.FC<FloatingChatbotProps> = ({
  preferredLanguage,
  onLanguageChange,
  currentTopicTitle,
  currentConceptTitle,
  isDarkMode,
  studentName,
  onDoubtResolved,
  onOpenApiKeySettings
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);

  const greetings: Record<LanguageMode, string> = {
    en: `Hello ${studentName}! I am Ms. Emily, your 24/7 universal personal AI tutor. Ask me anything on science, math, coding, languages, exam prep, or any question on your mind!`,
    ta: `வணக்கம் ${studentName}! நான் உங்கள் ஆசிரியை எமிலி. அறிவியல், கணிதம், கணினி, மொழி அல்லது உங்கள் மனதில் உள்ள எந்த ஒரு கேள்வியையும் என்னிடம் சுதந்திரமாகக் கேட்கலாம்!`,
    hi: `नमस्ते ${studentName}! मैं आपकी अध्यापिका सुश्री एमिली हूँ। विज्ञान, गणित, भाषा या किसी भी विषय पर आपका कोई भी सवाल हो, बेझिझक पूछें!`,
    es: `¡Hola ${studentName}! Soy tu tutora personal Emily. ¡Pregúntame cualquier cosa sobre ciencias, matemáticas, idiomas o cualquier tema que desees explorar!`,
    fr: `Bonjour ${studentName}! Je suis Mme Emily, votre tutrice IA. Posez-moi vos questions sur n'importe quel sujet (sciences, maths, langues, culture)!`,
    te: `నమస్కారం ${studentName}! నేను మీ టీచర్ ఎమిలీని. సైన్స్, మ్యాథ్స్, లేదా మీ మనసులోని ఏ సందేహమైనా ఇక్కడ అడగండి!`
  };

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'teacher',
      text: greetings[preferredLanguage] || greetings.en,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Update greeting when language changes
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [
          {
            id: 'welcome',
            sender: 'teacher',
            text: greetings[preferredLanguage] || greetings.en,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ];
      }
      return prev;
    });
  }, [preferredLanguage]);

  // Listen to speech engine talking state
  useEffect(() => {
    const unsub = speechEngine.onSpeakingChange(speaking => {
      if (!speaking) {
        setCurrentlySpeakingId(null);
      }
    });
    return unsub;
  }, []);

  const handleSpeakMessage = (msgId: string, text: string) => {
    if (currentlySpeakingId === msgId) {
      speechEngine.stopSpeaking();
      setCurrentlySpeakingId(null);
    } else {
      setCurrentlySpeakingId(msgId);
      speechEngine.speak(text, preferredLanguage, () => {
        setCurrentlySpeakingId(null);
      });
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    const text = textToSend.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: 'user-' + Date.now(),
      sender: 'student',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const { reply, source } = await askGeminiChat({
        message: text,
        conversationHistory: messages.map(m => ({ sender: m.sender, text: m.text })),
        topicTitle: currentTopicTitle,
        conceptTitle: currentConceptTitle,
        language: preferredLanguage,
        studentName
      });

      const teacherMsg: ChatMessage = {
        id: 'teacher-' + Date.now(),
        sender: 'teacher',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, teacherMsg]);
      onDoubtResolved?.();

      // Automatically speak the response in Ms. Emily's female voice (stopping previous speech first)
      speechEngine.stopSpeaking();
      speechEngine.speak(reply, preferredLanguage, () => {
        setCurrentlySpeakingId(null);
      });
      setCurrentlySpeakingId(teacherMsg.id);
    } catch (err: any) {
      console.error('Chat error:', err);
      const errorMsg: ChatMessage = {
        id: 'error-' + Date.now(),
        sender: 'teacher',
        text: `Regarding "${text}": In ${currentConceptTitle}, system balance is conserved whenever inputs transform into stable outputs. How does this connect with what you are studying?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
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
          setInputText(transcript);
          if (isFinal) {
            setIsListening(false);
            handleSendMessage(transcript);
          }
        },
        () => setIsListening(false),
        () => setIsListening(false)
      );
    }
  };

  const quickPrompts: Record<LanguageMode, string[]> = {
    en: [
      'Explain how quantum computers work ⚛️',
      'Give me a fun memory trick for studying 🧠',
      'Help me solve a math puzzle 📐',
      'Tips to improve my daily focus 🎯'
    ],
    ta: [
      'குவாண்டம் கணினி எப்படி செயல்படுகிறது? ⚛️',
      'படிப்பை நினைவில் வைக்க எளிய வழி 🧠',
      'ஒரு சுவாரசியமான கணித புதிர் 📐',
      'கவனத்தை அதிகரிக்க வழிகள் 🎯'
    ],
    hi: [
      'क्वांटम कंप्यूटर कैसे काम करते हैं? ⚛️',
      'याद रखने की सबसे अच्छी तकनीक क्या है? 🧠',
      'एक गणितीय पहेली पूछिए 📐',
      'एकाग्रता कैसे बढ़ाएं? 🎯'
    ],
    es: [
      '¿Cómo funcionan las computadoras cuánticas? ⚛️',
      'Un truco mnemotécnico para estudiar 🧠',
      'Ayúdame con un acertijo matemático 📐',
      'Consejos para mejorar el enfoque 🎯'
    ],
    fr: [
      'Comment fonctionne l\'ordinateur quantique? ⚛️',
      'Une astuce mnémotechnique pour réviser 🧠',
      'Une énigme mathématique stimulante 📐',
      'Astuces pour booster ma concentration 🎯'
    ],
    te: [
      'క్వాంటం కంప్యూటర్లు ఎలా పనిచేస్తాయి? ⚛️',
      'గుర్తుంచుకోవడానికి సులభమైన ఉపాయం 🧠',
      'ఒక ఆసక్తికరమైన గణిత పజిల్ 📐',
      'ఏకాగ్రత పెంచుకోవడానికి చిట్కాలు 🎯'
    ]
  };

  return (
    <>
      {/* Floating Round Trigger Button on Left Side */}
      <div className="fixed bottom-6 left-6 z-40">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-14 h-14 rounded-full p-0.5 shadow-2xl transition-all duration-300 flex items-center justify-center active:scale-95 group relative ${
            isOpen
              ? 'bg-rose-500 scale-105'
              : 'bg-gradient-to-tr from-amber-400 via-indigo-600 to-cyan-400 animate-pulse hover:scale-110 shadow-indigo-500/40'
          }`}
          title="Chat with Ms. Emily (Multi-Language AI Tutor)"
        >
          <div className={`w-full h-full rounded-full flex items-center justify-center transition-colors ${
            isOpen ? 'bg-rose-600 text-white' : isDarkMode ? 'bg-slate-950 text-indigo-300' : 'bg-white text-indigo-600'
          }`}>
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <div className="relative flex items-center justify-center">
                <MessageSquare className="w-6 h-6 group-hover:scale-110 transition-transform" />
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
              </div>
            )}
          </div>

          {/* Floating Pill Label */}
          {!isOpen && (
            <span className="absolute left-16 bg-slate-900/90 text-white text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-xl border border-indigo-500/30 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              Chat with Ms. Emily 💬
            </span>
          )}
        </button>
      </div>

      {/* Floating Chat Drawer Window */}
      {isOpen && (
        <div className={`fixed bottom-24 left-6 z-40 w-[92vw] sm:w-[400px] h-[520px] max-h-[82vh] rounded-3xl border shadow-2xl flex flex-col overflow-hidden backdrop-blur-2xl animate-fadeIn transition-all ${
          isDarkMode
            ? 'bg-slate-900/95 border-indigo-500/30 text-white shadow-slate-950/80'
            : 'bg-white/95 border-indigo-100 text-slate-900 shadow-indigo-200/50'
        }`}>
          {/* Header */}
          <div className={`px-4 py-3 border-b flex items-center justify-between transition-colors ${
            isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50/80 border-indigo-100'
          }`}>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-amber-400 to-indigo-600 p-0.5 shadow-md">
                <div className={`w-full h-full rounded-[14px] flex items-center justify-center ${
                  isDarkMode ? 'bg-slate-950' : 'bg-white'
                }`}>
                  <GraduationCap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-black">Ms. Emily &bull; AI Tutor</h4>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <p className="text-[10px] text-slate-400">Always here to answer your doubts</p>
              </div>
            </div>

            {/* Language Selector & Gemini Key in Chat Header */}
            <div className="flex items-center gap-1.5">
              {onOpenApiKeySettings && (
                <button
                  onClick={onOpenApiKeySettings}
                  className={`px-2 py-1 rounded-xl text-[10px] font-bold border transition-all ${
                    hasConfiguredApiKey()
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                      : 'bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400 animate-pulse'
                  }`}
                  title="Configure Google Gemini API Key"
                >
                  {hasConfiguredApiKey() ? '🟢 Gemini' : '🔑 Key'}
                </button>
              )}
              <div className={`flex items-center gap-1 border rounded-xl px-2 py-1 text-[11px] ${
                isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
              }`}>
                <Languages className="w-3 h-3 text-indigo-500" />
                <select
                  value={preferredLanguage}
                  onChange={e => onLanguageChange(e.target.value as LanguageMode)}
                  className="bg-transparent text-[11px] font-bold focus:outline-none cursor-pointer"
                >
                  <option value="en">EN</option>
                  <option value="ta">தமிழ்</option>
                  <option value="hi">हिन्दी</option>
                  <option value="es">ES</option>
                  <option value="fr">FR</option>
                  <option value="te">తెలుగు</option>
                </select>
              </div>

              <button
                onClick={() => {
                  setMessages([
                    {
                      id: 'welcome',
                      sender: 'teacher',
                      text: greetings[preferredLanguage] || greetings.en,
                      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    }
                  ]);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-800/20 transition-colors"
                title="Restart Chat / Clear history"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Universal AI Tutor Banner */}
          <div className={`px-4 py-1.5 border-b text-[10px] flex items-center justify-between ${
            isDarkMode ? 'bg-indigo-950/40 border-indigo-900/40 text-indigo-300' : 'bg-indigo-50/70 border-indigo-100 text-indigo-800'
          }`}>
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>Universal AI Tutor &bull; Independent of active lesson</span>
            </span>
            <span className="font-semibold text-[9px] uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              All Subjects
            </span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'teacher' && (
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-amber-400 to-indigo-500 flex items-center justify-center text-white text-xs shrink-0 shadow-sm mt-0.5">
                    👩‍🏫
                  </div>
                )}

                <div className={`max-w-[82%] rounded-2xl p-3 text-xs leading-relaxed relative group ${
                  msg.sender === 'student'
                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white rounded-tr-none shadow-md'
                    : isDarkMode
                    ? 'bg-slate-950 border border-slate-800 text-slate-100 rounded-tl-none'
                    : 'bg-slate-100 border border-slate-200/80 text-slate-800 rounded-tl-none shadow-sm'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  
                  <div className="flex items-center justify-between mt-1 text-[9px] opacity-60">
                    <span>{msg.timestamp}</span>

                    {msg.sender === 'teacher' && (
                      <button
                        onClick={() => handleSpeakMessage(msg.id, msg.text)}
                        className={`p-1 rounded hover:opacity-100 transition-opacity ml-2 ${
                          currentlySpeakingId === msg.id ? 'text-amber-500 font-bold' : ''
                        }`}
                        title="Listen to Ms. Emily"
                      >
                        {currentlySpeakingId === msg.id ? (
                          <VolumeX className="w-3 h-3 text-amber-500 animate-pulse" />
                        ) : (
                          <Volume2 className="w-3 h-3 text-indigo-500 dark:text-cyan-400" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {msg.sender === 'student' && (
                  <div className="w-7 h-7 rounded-xl bg-cyan-600 text-white flex items-center justify-center text-xs shrink-0 shadow-sm mt-0.5 font-bold">
                    🎓
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <div className="w-6 h-6 rounded-xl bg-indigo-500/20 text-indigo-500 flex items-center justify-center text-xs animate-bounce">
                  ✨
                </div>
                <span>Ms. Emily is preparing an explanation...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Chips */}
          <div className={`px-3 py-2 border-t flex items-center gap-1.5 overflow-x-auto scrollbar-none ${
            isDarkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50/70 border-indigo-100'
          }`}>
            {(quickPrompts[preferredLanguage] || quickPrompts.en).map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-semibold whitespace-nowrap transition-colors border ${
                  isDarkMode
                    ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-indigo-50 shadow-sm'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <div className={`p-3 border-t flex items-center gap-2 ${
            isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-indigo-100'
          }`}>
            {/* Mic Toggle */}
            <button
              onClick={toggleListening}
              className={`p-2.5 rounded-xl border transition-all ${
                isListening
                  ? 'bg-rose-500 text-white border-rose-400 shadow-md animate-pulse'
                  : 'bg-indigo-500/10 hover:bg-indigo-500/20 border-indigo-500/20 text-indigo-600 dark:text-indigo-400'
              }`}
              title="Speak Question (Voice Input)"
            >
              <Mic className="w-4 h-4" />
            </button>

            {/* Input Field */}
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendMessage(inputText)}
              placeholder={`Ask Ms. Emily a question in ${preferredLanguage.toUpperCase()}...`}
              className={`flex-1 text-xs rounded-xl px-3 py-2 border focus:outline-none transition-colors ${
                isDarkMode
                  ? 'bg-slate-900 border-slate-800 text-white focus:border-indigo-500'
                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-indigo-500'
              }`}
            />

            {/* Send Button */}
            <button
              onClick={() => handleSendMessage(inputText)}
              disabled={!inputText.trim() || isTyping}
              className="p-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-40 text-white shadow-md transition-all active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
