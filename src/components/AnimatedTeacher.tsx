import React, { useEffect, useState } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  BookOpen,
  PlayCircle,
  HelpCircle,
  Play,
  CheckCircle2,
  Smile,
  GraduationCap
} from 'lucide-react';
import { TeacherEmotion, LanguageMode, LearningStage, CurriculumTopic, ConceptStep } from '../types';
import { speechEngine } from '../utils/speech';
import { UI_TRANSLATIONS } from '../utils/translations';

interface AnimatedTeacherProps {
  emotion: TeacherEmotion;
  isSpeaking: boolean;
  currentSpeechText: string;
  preferredLanguage: LanguageMode;
  currentStage: LearningStage;
  isDarkMode: boolean;
  currentTopic: CurriculumTopic;
  currentConcept: ConceptStep;
  isSettlingIn?: boolean;
  onRepeatConcept: () => void;
  onExplainSimpler: () => void;
  onProvideAnalogy: () => void;
  onExpressConfusion: () => void;
  onSwitchLanguage: (lang: LanguageMode) => void;
}

export const AnimatedTeacher: React.FC<AnimatedTeacherProps> = ({
  emotion,
  isSpeaking,
  currentSpeechText,
  preferredLanguage,
  currentStage,
  isDarkMode,
  currentTopic,
  currentConcept,
  isSettlingIn = false,
  onRepeatConcept,
  onExplainSimpler,
  onProvideAnalogy,
  onExpressConfusion,
  onSwitchLanguage
}) => {
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [voiceRate, setVoiceRate] = useState<number>(0.95);

  // Auto-speak when speech text changes (and not in settle-in preparation time)
  useEffect(() => {
    if (isAudioMuted || isSettlingIn) {
      speechEngine.stopSpeaking();
      return;
    }

    if (currentSpeechText) {
      speechEngine.speak(currentSpeechText, preferredLanguage);
    }

    return () => {
      speechEngine.stopSpeaking();
    };
  }, [currentSpeechText, preferredLanguage, isAudioMuted, isSettlingIn]);

  useEffect(() => {
    speechEngine.currentRate = voiceRate;
  }, [voiceRate]);

  // Render topic-specific blackboard drawings
  const renderBoardChalkContent = () => {
    // TOPIC 1: PHOTOSYNTHESIS & BIOLOGY
    if (currentTopic.id === 'photosynthesis') {
      return (
        <div className="flex flex-col h-full justify-between p-3.5 text-emerald-100 font-chalk">
          {/* Board Title */}
          <div className="border-b border-white/20 pb-1 flex items-center justify-between">
            <span className="text-xs text-amber-300 font-bold chalk-text">🌿 LESSON: PHOTOSYNTHESIS</span>
            <span className="text-[10px] text-emerald-300 bg-white/10 px-1.5 py-0.5 rounded">Biology</span>
          </div>

          {/* Chemical Equation in Chalk */}
          <div className="bg-black/30 border border-white/15 rounded-xl p-2 my-1 text-center">
            <div className="text-[10px] text-amber-300 font-bold">BALANCED CHEMICAL EQUATION:</div>
            <div className="text-xs sm:text-sm font-mono font-bold text-white tracking-wide chalk-text mt-0.5">
              6CO₂ + 6H₂O + <span className="text-amber-300">Light ☀️</span> ➔ C₆H₁₂O₆ + 6O₂
            </div>
          </div>

          {/* Chalk Diagram (Sun, Leaf, Roots) */}
          <div className="grid grid-cols-3 gap-1.5 items-center my-1 bg-black/20 p-2 rounded-xl border border-white/10">
            <div className="text-center">
              <div className="text-2xl animate-spin" style={{ animationDuration: '20s' }}>☀️</div>
              <div className="text-[9px] text-amber-300 font-bold">Sunlight (hν)</div>
              <div className="text-[8px] text-emerald-300">Photons absorbed</div>
            </div>

            <div className="text-center border-x border-white/15 px-1">
              <div className="text-2xl">🍃</div>
              <div className="text-[9px] text-white font-bold">Chloroplasts</div>
              <div className="text-[8px] text-emerald-200">Sugar Factory</div>
            </div>

            <div className="text-center">
              <div className="text-2xl">💨</div>
              <div className="text-[9px] text-cyan-300 font-bold">Oxygen (O₂)</div>
              <div className="text-[8px] text-emerald-200">Life-Sustaining</div>
            </div>
          </div>

          {/* Core Chalk Bullet Points */}
          <div className="space-y-0.5 text-[10px] text-emerald-200/90 pl-1">
            <div>&bull; Roots pull water (<span className="text-cyan-300">H₂O</span>) from soil</div>
            <div>&bull; Leaves capture <span className="text-amber-300">CO₂</span> from air</div>
            <div>&bull; Chlorophyll converts light into <span className="text-white font-bold">Glucose sugar!</span></div>
          </div>
        </div>
      );
    }

    // TOPIC 2: ALGEBRA EQUATIONS
    if (currentTopic.id === 'algebra_equations') {
      return (
        <div className="flex flex-col h-full justify-between p-3.5 text-amber-100 font-chalk">
          <div className="border-b border-white/20 pb-1 flex items-center justify-between">
            <span className="text-xs text-amber-300 font-bold chalk-text">📐 LESSON: BALANCING EQUATIONS</span>
            <span className="text-[10px] text-amber-200 bg-white/10 px-1.5 py-0.5 rounded">Algebra</span>
          </div>

          {/* Chalk Balance Scale Drawing */}
          <div className="bg-black/30 border border-white/15 rounded-xl p-2 text-center my-1">
            <div className="text-2xl mb-1">⚖️</div>
            <div className="text-xs font-mono font-bold text-white chalk-text">
              [ 2x + 5 ] = [ 15 ]
            </div>
            <div className="text-[9px] text-amber-300 font-semibold mt-0.5">
              Keep both sides in perfect balance!
            </div>
          </div>

          {/* Step-by-step chalk solving */}
          <div className="space-y-1 text-[11px] font-mono bg-black/20 p-2 rounded-xl border border-white/10 text-white">
            <div className="flex justify-between">
              <span>Step 1: Subtract 5:</span>
              <span className="text-amber-300 font-bold">2x = 10</span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-1">
              <span>Step 2: Divide by 2:</span>
              <span className="text-emerald-300 font-bold">x = 5  ✓</span>
            </div>
          </div>

          <div className="text-[10px] text-amber-200/90 pl-1 italic">
            &ldquo;Whatever you do to one side, you MUST do to the other!&rdquo;
          </div>
        </div>
      );
    }

    // TOPIC 3: PYTHON PROGRAMMING
    if (currentTopic.id === 'python_programming') {
      return (
        <div className="flex flex-col h-full justify-between p-3.5 text-cyan-100 font-chalk">
          <div className="border-b border-white/20 pb-1 flex items-center justify-between">
            <span className="text-xs text-cyan-300 font-bold chalk-text">💻 LESSON: PYTHON BASICS</span>
            <span className="text-[10px] text-cyan-200 bg-white/10 px-1.5 py-0.5 rounded">Coding</span>
          </div>

          {/* Chalk Code Terminal */}
          <div className="bg-black/40 border border-white/15 rounded-xl p-2.5 font-mono text-[11px] text-cyan-200 space-y-1 my-1">
            <div className="text-slate-400 text-[10px]"># Variable & Output:</div>
            <div>
              <span className="text-amber-300">learner</span> = <span className="text-emerald-300">&quot;Brilliant&quot;</span>
            </div>
            <div>
              <span className="text-cyan-400">print</span>(f<span className="text-emerald-300">&quot;You are {'{learner}'}!&quot;</span>)
            </div>
            <div className="text-slate-400 text-[10px] pt-1"># Memory Pointer:</div>
            <div className="text-[10px] text-amber-200 flex items-center gap-1">
              <span>📦 [Variable Box]</span> ➔ <span>Stored in RAM</span>
            </div>
          </div>

          <div className="text-[10px] text-cyan-200/90 pl-1">
            &bull; Computers read instructions top-to-bottom step by step!
          </div>
        </div>
      );
    }

    // TOPIC 4: NEWTON'S LAWS / PHYSICS
    if (currentTopic.id === 'physics_motion') {
      return (
        <div className="flex flex-col h-full justify-between p-3.5 text-indigo-100 font-chalk">
          <div className="border-b border-white/20 pb-1 flex items-center justify-between">
            <span className="text-xs text-amber-300 font-bold chalk-text">⚡ LESSON: NEWTON'S LAWS</span>
            <span className="text-[10px] text-indigo-200 bg-white/10 px-1.5 py-0.5 rounded">Physics</span>
          </div>

          <div className="bg-black/30 border border-white/15 rounded-xl p-2.5 text-center my-1">
            <div className="text-xs text-indigo-200 font-bold uppercase">Newton's 2nd Law:</div>
            <div className="text-lg font-mono font-black text-amber-300 chalk-text my-0.5">
              F = m &times; a
            </div>
            <div className="text-[9px] text-white">Force = Mass &times; Acceleration</div>
          </div>

          {/* Force Vectors */}
          <div className="grid grid-cols-2 gap-2 text-[10px] bg-black/20 p-2 rounded-xl border border-white/10 text-white font-mono">
            <div>
              <span className="text-emerald-300 font-bold">1. Inertia:</span>
              <p className="text-[9px] text-slate-300">Objects resist changing state</p>
            </div>
            <div>
              <span className="text-cyan-300 font-bold">3. Action-Reaction:</span>
              <p className="text-[9px] text-slate-300">Equal &amp; opposite forces</p>
            </div>
          </div>

          <div className="text-[10px] text-indigo-200/90 pl-1">
            &bull; Push harder (more F) ➔ Object accelerates faster (more a)!
          </div>
        </div>
      );
    }

    // CUSTOM TOPIC / UPLOADED NOTES
    return (
      <div className="flex flex-col h-full justify-between p-3.5 text-white font-chalk">
        <div className="border-b border-white/20 pb-1 flex items-center justify-between">
          <span className="text-xs text-amber-300 font-bold chalk-text uppercase truncate max-w-[200px]">
            ✨ {currentTopic.title[preferredLanguage] || currentTopic.title.en}
          </span>
          <span className="text-[10px] text-amber-200 bg-white/10 px-1.5 py-0.5 rounded">Analyzed Topic</span>
        </div>

        {/* Mind Map Chalk Box */}
        <div className="bg-black/30 border border-white/15 rounded-xl p-2.5 my-1 text-center">
          <div className="text-[10px] text-amber-300 font-bold">ESSENTIAL CONCEPT:</div>
          <div className="text-xs sm:text-sm font-bold text-white chalk-text mt-0.5">
            {currentConcept.title[preferredLanguage] || currentConcept.title.en}
          </div>
        </div>

        <div className="space-y-1.5 text-[10px] bg-black/20 p-2 rounded-xl border border-white/10 text-emerald-100">
          <div className="flex items-center gap-1.5">
            <span className="text-amber-300 font-bold">Core:</span>
            <span>{currentConcept.coreIdea[preferredLanguage] || currentConcept.coreIdea.en}</span>
          </div>
          <div className="flex items-center gap-1.5 border-t border-white/10 pt-1">
            <span className="text-cyan-300 font-bold">Analogy:</span>
            <span>{currentConcept.analogy[preferredLanguage] || currentConcept.analogy.en}</span>
          </div>
        </div>

        <div className="text-[10px] text-amber-200/90 pl-1 italic">
          Mastered from foundational first principles.
        </div>
      </div>
    );
  };

  return (
    <div className={`relative flex flex-col h-full rounded-3xl border shadow-xl overflow-hidden transition-all duration-300 backdrop-blur-xl ${
      isDarkMode
        ? 'bg-gradient-to-b from-slate-900 via-indigo-950/30 to-slate-900 border-indigo-500/25'
        : 'bg-gradient-to-b from-white via-indigo-50/40 to-white border-indigo-100 shadow-indigo-100/50'
    }`}>
      {/* Top Teacher Header Bar */}
      <div className={`flex items-center justify-between px-5 py-3 border-b transition-colors z-20 ${
        isDarkMode ? 'border-slate-800 bg-slate-950/90' : 'border-indigo-100 bg-white/95'
      }`}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-indigo-500 to-cyan-400 p-0.5 shadow-md">
              <div className={`w-full h-full rounded-[14px] overflow-hidden flex items-center justify-center ${
                isDarkMode ? 'bg-slate-950' : 'bg-white'
              }`}>
                <img src="/teacher_avatar.png" alt="Ms. Emily" className="w-full h-full object-cover" />
              </div>
            </div>
            {isSpeaking && (
              <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white"></span>
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`font-extrabold text-sm tracking-wide ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                Ms. Emily
              </h3>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                Personal AI Tutor
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Spoken Guide &bull; Visual Chalkboard Studio</p>
          </div>
        </div>

        {/* Audio Controls */}
        <div className="flex items-center gap-2">
          {/* Replay Spoken Voice */}
          <button
            onClick={() => speechEngine.speak(currentSpeechText, preferredLanguage)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm ${
              isDarkMode
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-indigo-300'
                : 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-700'
            }`}
            title="Replay Spoken Explanation"
          >
            <PlayCircle className="w-4 h-4 text-indigo-600" />
            <span>{UI_TRANSLATIONS[preferredLanguage]?.speakButton || 'Speak'}</span>
          </button>

          {/* Mute/Unmute */}
          <button
            onClick={() => setIsAudioMuted(!isAudioMuted)}
            className={`p-2 rounded-xl border transition-colors ${
              isAudioMuted
                ? 'bg-rose-500/15 border-rose-500/30 text-rose-500'
                : isDarkMode
                ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
            title={isAudioMuted ? 'Unmute voice' : 'Mute voice'}
          >
            {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Classroom Studio Viewport: Chalkboard Background + Animated Teacher Foreground */}
      <div className="relative flex-1 min-h-[350px] p-3 overflow-hidden flex flex-col justify-end">
        {/* ============================================================== */}
        {/* CLASSROOM CHALKBOARD / BLACKBOARD (BEHIND & BESIDE TEACHER)   */}
        {/* ============================================================== */}
        <div className="absolute inset-x-3 top-3 bottom-3 rounded-2xl overflow-hidden shadow-2xl border-4 border-[#5a381e] z-0 flex flex-col">
          {/* Authentic Wood Frame Corner Brackets */}
          <div className="absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-amber-600/70 pointer-events-none" />
          <div className="absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 border-amber-600/70 pointer-events-none" />
          <div className="absolute bottom-6 left-1 w-3 h-3 border-b-2 border-l-2 border-amber-600/70 pointer-events-none" />
          <div className="absolute bottom-6 right-1 w-3 h-3 border-b-2 border-r-2 border-amber-600/70 pointer-events-none" />

          {/* Chalkboard Slate Surface */}
          <div className="relative flex-1 chalk-board-texture overflow-hidden p-1">
            {/* Soft Ambient Classroom Glow */}
            <div className="absolute top-0 right-1/4 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Left Portion of Board: Topic Drawings & Notes */}
            <div className="relative z-10 w-[62%] sm:w-[65%] h-full flex flex-col justify-between">
              {renderBoardChalkContent()}
            </div>
          </div>

          {/* Bottom Wooden Chalk Tray with Chalk Sticks & Eraser */}
          <div className="h-5 bg-gradient-to-r from-[#442610] via-[#5c3a21] to-[#442610] border-t-2 border-[#2e1708] shadow-inner flex items-center justify-between px-4 z-10">
            {/* Chalk sticks */}
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-1.5 rounded-sm bg-white/90 shadow-sm" title="White chalk" />
              <span className="w-4 h-1.5 rounded-sm bg-amber-300 shadow-sm" title="Yellow chalk" />
              <span className="w-4 h-1.5 rounded-sm bg-cyan-300 shadow-sm" title="Cyan chalk" />
              <span className="w-3.5 h-1.5 rounded-sm bg-rose-300 shadow-sm" title="Pink chalk" />
            </div>

            {/* Wooden Felt Duster / Eraser */}
            <div className="flex items-center gap-1">
              <div className="w-7 h-2 rounded-sm bg-[#8b5a2b] border border-[#3e2210] flex items-center justify-center shadow-xs">
                <span className="w-5 h-1 bg-[#2b180a] rounded-xs" />
              </div>
              <span className="text-[8px] text-amber-200/60 font-mono hidden sm:inline">Chalkboard Studio</span>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* ANIMATED TEACHER CHARACTER FIGURE (STANDING IN FRONT OF BOARD) */}
        {/* ============================================================== */}
        <div className="absolute right-0 bottom-0 z-10 w-[42%] sm:w-[40%] max-w-[240px] pointer-events-none flex flex-col items-center">
          <div className="relative">
            {/* Glowing Aura when speaking */}
            {isSpeaking && (
              <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-indigo-500/30 via-amber-300/30 to-cyan-400/30 blur-lg animate-pulse" />
            )}

            {/* Teacher Full Figure */}
            <div className={`relative transition-all duration-500 ${
              isSpeaking ? 'animate-teacher-speaking scale-[1.02]' : 'animate-float'
            }`}>
              <img
                src="/teacher_cutout.png"
                alt="AI Animated Teacher - Ms. Emily"
                className="w-full h-auto object-contain filter drop-shadow-2xl select-none"
              />

              {/* Active Speaking Sound Wave and Subtle Lip Movement only while talking */}
              {isSpeaking && (
                <div
                  className="absolute pointer-events-none flex items-center justify-center"
                  style={{
                    left: '53.15%',
                    top: '34.56%',
                    transform: 'translate(-50%, -50%)',
                    width: '24px',
                    height: '14px'
                  }}
                >
                  <span className="absolute w-6 h-6 rounded-full border border-cyan-400/60 animate-sound-ripple" />
                  <div className="w-3.5 h-2.5 bg-[#8b2d35] rounded-full animate-mouth-talk overflow-hidden border border-[#5c1c22] shadow-xs flex items-center justify-center">
                    <div className="w-2.5 h-0.5 bg-white/95 rounded-full -mt-0.5" />
                  </div>
                </div>
              )}
            </div>

            {/* Celebration Badge when Appreciating */}
            {currentStage === 'appreciate' && (
              <div className="absolute top-2 -left-6 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 px-2.5 py-1 rounded-full text-[10px] font-black shadow-lg animate-bounce flex items-center gap-1 z-20">
                <span>🌟</span>
                <span>Mastered!</span>
              </div>
            )}
          </div>
        </div>

        {/* Live Audio Speaking Waveform Indicator */}
        {isSpeaking && !isAudioMuted && (
          <div className={`absolute bottom-5 left-6 z-20 flex items-end gap-1 px-3 py-1.5 rounded-xl border backdrop-blur-md ${
            isDarkMode
              ? 'bg-slate-950/85 border-indigo-500/30 text-indigo-300'
              : 'bg-white/95 border-indigo-200 text-indigo-700 shadow-md'
          }`}>
            <span className="w-1 h-3 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1 h-5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1 h-3.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            <span className="w-1 h-4.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '450ms' }} />
            <span className="text-[11px] font-bold ml-1.5">
              {UI_TRANSLATIONS[preferredLanguage]?.teacherSpeaking || 'Ms. Emily Speaking...'}
            </span>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* TEACHER'S DIALOGUE & ALWAYS-VISIBLE TEACHER HELP TOOLBAR       */}
      {/* ============================================================== */}
      <div className={`p-4 border-t backdrop-blur-md flex flex-col gap-3 transition-colors ${
        isDarkMode ? 'bg-slate-950/95 border-slate-800' : 'bg-white/95 border-indigo-100'
      }`}>
        {/* Dialogue Card */}
        <div className={`rounded-2xl p-3.5 border shadow-sm transition-all ${
          isDarkMode
            ? 'bg-slate-900/90 border-slate-800 text-slate-100'
            : 'bg-indigo-50/70 border-indigo-100 text-slate-800'
        }`}>
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>Teacher's Spoken Guidance:</span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed font-medium">
            {currentSpeechText}
          </p>
        </div>

        {/* Dedicated Teacher Help Action Toolbar (Always visible directly in teacher dialogue) */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 shrink-0">
            <GraduationCap className="w-4 h-4 text-indigo-500" />
            <span className="font-extrabold text-slate-700 dark:text-slate-300">
              {UI_TRANSLATIONS[preferredLanguage]?.teacherHelp || 'Teacher Help:'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none flex-1 justify-end">
            <button
              onClick={onRepeatConcept}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
                isDarkMode
                  ? 'bg-indigo-950/60 hover:bg-indigo-900 border-indigo-500/30 text-indigo-200'
                  : 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-800 shadow-xs'
              }`}
              title="Repeat concept from basics"
            >
              <RotateCcw className="w-3.5 h-3.5 text-indigo-500" />
              <span>{UI_TRANSLATIONS[preferredLanguage]?.btnRepeat || 'Repeat'}</span>
            </button>

            <button
              onClick={onExplainSimpler}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
                isDarkMode
                  ? 'bg-amber-950/60 hover:bg-amber-900 border-amber-500/30 text-amber-200'
                  : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800 shadow-xs'
              }`}
              title="Explain in simpler words"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{UI_TRANSLATIONS[preferredLanguage]?.btnSimpler || 'Explain Simpler'}</span>
            </button>

            <button
              onClick={onProvideAnalogy}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
                isDarkMode
                  ? 'bg-cyan-950/60 hover:bg-cyan-900 border-cyan-500/30 text-cyan-200'
                  : 'bg-cyan-50 hover:bg-cyan-100 border-cyan-200 text-cyan-800 shadow-xs'
              }`}
              title="Give an everyday real-world analogy"
            >
              <BookOpen className="w-3.5 h-3.5 text-cyan-500" />
              <span>{UI_TRANSLATIONS[preferredLanguage]?.btnAnalogy || 'Give Analogy'}</span>
            </button>

            <button
              onClick={onExpressConfusion}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
                isDarkMode
                  ? 'bg-rose-950/60 hover:bg-rose-900 border-rose-500/30 text-rose-200'
                  : 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-800 shadow-xs'
              }`}
              title="I'm confused – help me understand!"
            >
              <HelpCircle className="w-3.5 h-3.5 text-rose-500" />
              <span>{UI_TRANSLATIONS[preferredLanguage]?.btnConfused || "I'm Confused"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
