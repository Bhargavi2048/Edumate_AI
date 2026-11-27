import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  Languages,
  MessageSquare,
  HelpCircle,
  Volume2
} from 'lucide-react';
import { LanguageMode, ChatMessage } from '../types';
import { speechEngine } from '../utils/speech';

interface VoiceChatBarProps {
  onSendMessage: (text: string) => void;
  preferredLanguage: LanguageMode;
  onLanguageChange: (lang: LanguageMode) => void;
  chatMessages: ChatMessage[];
}

export const VoiceChatBar: React.FC<VoiceChatBarProps> = ({
  onSendMessage,
  preferredLanguage,
  onLanguageChange,
  chatMessages
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechInterim, setSpeechInterim] = useState('');

  // Handle Speech Recognition
  const toggleListening = () => {
    if (isListening) {
      speechEngine.stopListening();
      setIsListening(false);
      setSpeechInterim('');
    } else {
      setIsListening(true);
      setSpeechInterim('Listening... speak now...');

      const started = speechEngine.startListening(
        preferredLanguage === 'ta' ? 'ta' : 'en',
        (transcript: string, isFinal: boolean) => {
          if (isFinal) {
            setInputText(transcript);
            setSpeechInterim('');
            setIsListening(false);
            onSendMessage(transcript);
          } else {
            setSpeechInterim(transcript);
          }
        },
        (error: any) => {
          console.warn('Speech recognition error:', error);
          setIsListening(false);
          setSpeechInterim('');
        },
        () => {
          setIsListening(false);
          setSpeechInterim('');
        }
      );

      if (!started) {
        setIsListening(false);
        setSpeechInterim('');
      }
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-indigo-500/20 shadow-xl overflow-hidden backdrop-blur-md flex flex-col">
      {/* Quick Suggestion Chips */}
      <div className="px-4 py-2.5 bg-slate-950/80 border-b border-indigo-500/10 flex items-center gap-2 overflow-x-auto scrollbar-none">
        <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1 shrink-0">
          <Sparkles className="w-3 h-3 text-indigo-400" />
          Ask:
        </span>
        <button
          onClick={() => onSendMessage('Why does this concept matter in real life?')}
          className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs border border-slate-700/60 whitespace-nowrap transition-colors"
        >
          💡 Why does this matter?
        </button>
        <button
          onClick={() => onSendMessage('Can you repeat that with a simple kitchen analogy?')}
          className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs border border-slate-700/60 whitespace-nowrap transition-colors"
        >
          🍳 Kitchen Analogy
        </button>
        <button
          onClick={() => onSendMessage('இதனை தமிழில் விளக்க முடியுமா? (Explain in Tamil)')}
          className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs border border-slate-700/60 whitespace-nowrap transition-colors"
        >
          🗣️ தமிழில் சொல்
        </button>
        <button
          onClick={() => onSendMessage('I am still confused about the formula, can you break it down step-by-step?')}
          className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs border border-slate-700/60 whitespace-nowrap transition-colors"
        >
          ❓ Break down formula
        </button>
      </div>

      {/* Input row */}
      <div className="p-3 bg-slate-950/90 flex items-center gap-2">
        {/* Mic Toggle Button */}
        <button
          onClick={toggleListening}
          className={`relative p-3 rounded-xl border transition-all ${
            isListening
              ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/30 animate-pulse'
              : 'bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border-indigo-500/40'
          }`}
          title={isListening ? 'Stop listening' : 'Speak to AI Teacher (Voice Input)'}
        >
          {isListening ? <Mic className="w-5 h-5 animate-bounce" /> : <Mic className="w-5 h-5" />}
          {isListening && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
            </span>
          )}
        </button>

        {/* Text Input */}
        <div className="relative flex-1">
          <input
            type="text"
            value={isListening ? speechInterim : inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isListening
                ? 'Listening to your voice...'
                : preferredLanguage === 'ta'
                ? 'ஆசிரியரிடம் உங்கள் சந்தேகங்களைக் கேளுங்கள்...'
                : 'Ask your teacher anything (e.g. "I didn\'t understand the formula")...'
            }
            className={`w-full bg-slate-900 border rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
              isListening ? 'border-rose-500 text-rose-200' : 'border-slate-800 focus:border-indigo-500'
            }`}
          />
        </div>

        {/* Send Button */}
        <button
          onClick={handleSend}
          disabled={!inputText.trim()}
          className="p-3 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-40 text-white rounded-xl shadow-md transition-all active:scale-95"
          title="Send Question"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
