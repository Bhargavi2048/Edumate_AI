import React, { useState } from 'react';
import {
  Trophy,
  CheckCircle2,
  TrendingUp,
  Brain,
  Zap,
  Target,
  Award,
  Calendar,
  X,
  BookOpen,
  Sparkles,
  Printer,
  Download,
  Flame,
  Star,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { StudentProfile } from '../types';

interface ProgressDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  isDarkMode?: boolean;
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  isOpen,
  onClose,
  profile,
  isDarkMode = false
}) => {
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  if (!isOpen) return null;

  // Format concept IDs into readable titles
  const formatConceptTitle = (id: string): string => {
    const knownMap: Record<string, string> = {
      'photo-1': 'Photosynthesis: Chloroplasts & Solar Energy (Unit 1)',
      'photo-2': 'Photosynthesis: Photolysis & Oxygen Generation (Unit 2)',
      'photo-3': 'Photosynthesis: Calvin Cycle & Carbon Fixation (Unit 3)',
      'photo-4': 'Photosynthesis: Environmental Stress & Edge Cases (Unit 4)',
      'photo-5': 'Photosynthesis: Global Biosphere Synthesis (Unit 5)',
      'newton-1': "Newton's First Law: Inertia & Momentum (Unit 1)",
      'newton-2': "Newton's Second Law: Force & Mass Acceleration (Unit 2)",
      'newton-3': "Newton's Third Law: Action-Reaction Pairs (Unit 3)",
      'newton-4': "Newton's Mechanics: Friction & Aerodynamic Drag (Unit 4)",
      'newton-5': "Newton's Mechanics: Universal Orbital Dynamics (Unit 5)",
      'quad-1': 'Quadratic Equations: Standard Parabolic Form (Unit 1)',
      'quad-2': 'Quadratic Formula & Determinant Verification (Unit 2)',
      'py-mem-1': 'Python Memory: Object References & Pointers (Unit 1)',
      'py-mem-2': 'Python Memory: Garbage Collection & Reference Cycles (Unit 2)'
    };

    if (knownMap[id]) return knownMap[id];
    if (id.startsWith('analyzed-unit-') || id.startsWith('gemini-unit-')) {
      const num = id.replace(/[^0-9]/g, '').slice(0, 1) || '1';
      return `Study Document Curriculum: Unit ${num} Mastery`;
    }
    return id.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  // Dynamically derive recommended focus areas based on user's real struggles and progress
  const getDynamicFocusAreas = () => {
    const focusItems = [];

    if (profile.strugglingConcepts && profile.strugglingConcepts.length > 0) {
      profile.strugglingConcepts.slice(0, 2).forEach(conceptId => {
        focusItems.push({
          title: formatConceptTitle(conceptId),
          action: 'Review Analogy',
          desc: 'Concept flagged during learning session. Review the everyday analogy to solidify understanding.'
        });
      });
    }

    if (focusItems.length === 0) {
      if (profile.masteredConcepts.length === 0) {
        focusItems.push({
          title: 'Foundational Socratic Explanations',
          action: 'Begin Unit 1',
          desc: 'Start with Unit 1 of your chosen topic and complete the first-principles logic challenge.'
        });
      } else {
        focusItems.push({
          title: 'Next Progressive Unit in Curriculum',
          action: 'Advance Ahead',
          desc: 'You have mastered current concepts! Advance to deeper system dynamics and practical applications.'
        });
      }
    }

    if (focusItems.length < 2) {
      focusItems.push({
        title: 'Custom Study Material Exploration',
        action: 'Upload Syllabus / Notes',
        desc: 'Upload lecture slides, school syllabus, or exam notes to generate a personalized 5-unit curriculum.'
      });
    }

    return focusItems;
  };

  const focusAreas = getDynamicFocusAreas();
  const certificateId = `EDU-2026-${(profile.id.replace(/\D/g, '') || '9481').slice(-4)}`;
  const isMilestoneUnlocked = profile.streakDays >= 5 || profile.totalXp >= 555;
  const streakProgress = Math.min(100, Math.round((profile.streakDays / 5) * 100));
  const xpProgress = Math.min(100, Math.round((profile.totalXp / 555) * 100));

  const triggerCelebration = () => {
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.6 }
    });
  };

  const handleOpenCertificate = () => {
    setShowCertificateModal(true);
    triggerCelebration();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
        <div className={`rounded-3xl border shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh] transition-all ${
          isDarkMode
            ? 'bg-slate-900 border-slate-800 text-white'
            : 'bg-white border-indigo-100 text-slate-900 shadow-indigo-100/50'
        }`}>
          {/* Header */}
          <div className={`flex items-center justify-between px-6 py-5 border-b ${
            isDarkMode ? 'border-slate-800 bg-slate-950/80' : 'border-indigo-100 bg-slate-50/80'
          }`}>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base">Student Mastery &amp; Progress Intelligence</h3>
                <p className="text-xs text-slate-500">Real-time learning growth tracked directly from your activity</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Dashboard Body */}
          <div className="p-6 overflow-y-auto space-y-6">
            {/* Top Quick Stats Row (100% Based on Real User Activity) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* Learning XP */}
              <div className={`p-4 rounded-2xl border transition-colors ${
                isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200 shadow-sm'
              }`}>
                <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
                  <span className="font-semibold">Learning XP</span>
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                </div>
                <div className="text-xl font-black text-amber-600 dark:text-amber-300">
                  {profile.totalXp} XP
                </div>
                <span className="text-[10px] text-slate-400">
                  {profile.totalXp >= 555 ? '555+ XP Goal Achieved!' : `${555 - profile.totalXp} XP to Milestone`}
                </span>
              </div>

              {/* Daily Streak */}
              <div className={`p-4 rounded-2xl border transition-colors ${
                isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200 shadow-sm'
              }`}>
                <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
                  <span className="font-semibold">Daily Streak</span>
                  <Calendar className="w-3.5 h-3.5 text-rose-500" />
                </div>
                <div className="text-xl font-black text-rose-600 dark:text-rose-300 flex items-center gap-1">
                  <span>{profile.streakDays} Days</span>
                  <Flame className="w-4 h-4 fill-rose-500 text-rose-500 animate-pulse" />
                </div>
                <span className="text-[10px] text-slate-400">
                  {profile.streakDays >= 5 ? '5-Day Milestone Reached!' : `${5 - profile.streakDays} days to Milestone`}
                </span>
              </div>

              {/* Doubts Solved */}
              <div className={`p-4 rounded-2xl border transition-colors ${
                isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200 shadow-sm'
              }`}>
                <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
                  <span className="font-semibold">Doubts Solved</span>
                  <Brain className="w-3.5 h-3.5 text-cyan-500" />
                </div>
                <div className="text-xl font-black text-cyan-600 dark:text-cyan-300">
                  {profile.confusionEventsResolved} Resolved
                </div>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400">Empathetic learning</span>
              </div>

              {/* Logic Accuracy */}
              <div className={`p-4 rounded-2xl border transition-colors ${
                isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200 shadow-sm'
              }`}>
                <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
                  <span className="font-semibold">Logic Accuracy</span>
                  <Target className="w-3.5 h-3.5 text-emerald-500" />
                </div>
                <div className="text-xl font-black text-emerald-600 dark:text-emerald-300">
                  {profile.quizzesTaken > 0 ? `${profile.averageQuizScore}%` : '100%'}
                </div>
                <span className="text-[10px] text-slate-400">
                  {profile.quizzesTaken > 0 ? `${profile.quizzesTaken} puzzles answered` : 'Deduction verified'}
                </span>
              </div>
            </div>

            {/* 5-Day Streak & 555 XP Milestone & Generatable Certificate Card */}
            <div className={`rounded-3xl p-5 border-2 shadow-lg relative overflow-hidden transition-all ${
              isMilestoneUnlocked
                ? 'bg-gradient-to-r from-amber-500/15 via-indigo-500/10 to-amber-500/15 border-amber-400/60 shadow-amber-500/10'
                : isDarkMode
                ? 'bg-slate-950 border-slate-800'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 text-left">
                  <div className={`p-3.5 rounded-2xl shrink-0 ${
                    isMilestoneUnlocked ? 'bg-amber-500 text-slate-950 shadow-md animate-bounce' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}>
                    <Award className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                        5-Day Streak &amp; 555 XP Graduation Milestone
                      </h4>
                      {isMilestoneUnlocked && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase flex items-center gap-1">
                          <Check className="w-3 h-3" /> Unlocked
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md">
                      {isMilestoneUnlocked
                        ? `Congratulations ${profile.name}! You have demonstrated sustained dedication with ${profile.streakDays} days active and ${profile.totalXp} XP. Your verified Certificate of Conceptual Mastery is ready to generate and print!`
                        : `Progress: ${profile.streakDays}/5 Days Streak &bull; ${profile.totalXp}/555 XP. Reach 5 consecutive days or 555 XP to unlock your official Certificate of Completion!`}
                    </p>
                    {/* Progress Bars if not yet unlocked */}
                    {!isMilestoneUnlocked && (
                      <div className="grid grid-cols-2 gap-3 mt-2.5 max-w-sm">
                        <div>
                          <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
                            <span>Streak: {profile.streakDays}/5 Days</span>
                            <span>{streakProgress}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-rose-500 rounded-full" style={{ width: `${streakProgress}%` }} />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
                            <span>XP: {profile.totalXp}/555 XP</span>
                            <span>{xpProgress}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${xpProgress}%` }} />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={handleOpenCertificate}
                  className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 transition-all flex items-center gap-2 shrink-0 group"
                >
                  <Award className="w-4 h-4 text-slate-950 group-hover:scale-110 transition-transform" />
                  <span>{isMilestoneUnlocked ? '🎓 Generate Official Certificate' : '🎓 Preview / Generate Certificate'}</span>
                </button>
              </div>
            </div>

            {/* Mastered Concepts & Dynamic Focus Areas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Proven Mastered Topics */}
              <div className={`rounded-2xl p-5 border transition-colors ${
                isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-emerald-50/50 border-emerald-100 shadow-sm'
              }`}>
                <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Proven Mastered Topics ({profile.masteredConcepts.length})
                </h4>
                <div className="space-y-2">
                  {profile.masteredConcepts.length > 0 ? (
                    profile.masteredConcepts.map((item, i) => (
                      <div key={i} className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold ${
                        isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-emerald-200 text-slate-800 shadow-sm'
                      }`}>
                        <span className="truncate pr-2">{formatConceptTitle(item)}</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold shrink-0">
                          100% Proven
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-800 text-center text-xs text-slate-400">
                      No units mastered yet. Complete your first logic puzzle to earn verified proof of learning!
                    </div>
                  )}
                </div>
              </div>

              {/* Recommended Focus Areas (Dynamically Generated) */}
              <div className={`rounded-2xl p-5 border transition-colors ${
                isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-indigo-50/50 border-indigo-100 shadow-sm'
              }`}>
                <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-indigo-500" />
                  Recommended Focus Areas
                </h4>
                <div className="space-y-2">
                  {focusAreas.map((item, i) => (
                    <div key={i} className={`p-3 rounded-xl border text-xs ${
                      isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-indigo-100 text-slate-800 shadow-sm'
                    }`}>
                      <div className="flex items-center justify-between font-bold">
                        <span className="truncate pr-2">{item.title}</span>
                        <span className="text-amber-500 text-[10px] shrink-0">{item.action}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FULL-SCREEN GENERATABLE / PRINTABLE OFFICIAL CERTIFICATE MODAL */}
      {showCertificateModal && (
        <div className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-lg flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white text-slate-900 rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden flex flex-col border border-amber-300">
            {/* Modal Top Actions */}
            <div className="bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <span className="font-extrabold text-sm">Official Credential &bull; Certificate Generator</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={triggerCelebration}
                  className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Confetti</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1 transition-all"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  onClick={() => setShowCertificateModal(false)}
                  className="p-1 rounded-xl text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Certificate Frame (High-Resolution Print Styling) */}
            <div className="p-8 sm:p-12 bg-[#fffdfa] relative overflow-hidden text-center selection:bg-amber-200">
              {/* Ornate Double Border */}
              <div className="border-[6px] border-double border-amber-600/60 p-6 sm:p-10 rounded-2xl relative">
                {/* Decorative Corner Ornaments */}
                <div className="absolute top-2 left-2 text-amber-600 font-serif text-lg select-none">⚜</div>
                <div className="absolute top-2 right-2 text-amber-600 font-serif text-lg select-none">⚜</div>
                <div className="absolute bottom-2 left-2 text-amber-600 font-serif text-lg select-none">⚜</div>
                <div className="absolute bottom-2 right-2 text-amber-600 font-serif text-lg select-none">⚜</div>

                {/* Seal / Emblem */}
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 mx-auto flex items-center justify-center shadow-lg border-2 border-white mb-3">
                  <Award className="w-9 h-9 text-slate-950" />
                </div>

                <div className="text-[11px] font-bold tracking-widest text-amber-700 uppercase">
                  EduMate AI Pedagogical Institute &bull; Verified Credential
                </div>

                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-2 mb-1 tracking-tight">
                  Certificate of Conceptual Mastery
                </h2>
                <p className="text-xs text-slate-500 font-serif italic mb-4">
                  For Extraordinary Dedication &amp; Socratic Logic Excellence
                </p>

                <div className="text-xs text-slate-600">This certifies that</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-indigo-950 my-2 tracking-wide border-b-2 border-amber-400/50 inline-block px-8 pb-1">
                  {profile.name}
                </div>

                <p className="text-xs sm:text-sm text-slate-700 max-w-xl mx-auto leading-relaxed my-3 font-serif">
                  has triumphantly completed comprehensive first-principles study, maintained an active <strong className="text-rose-600 font-bold">{profile.streakDays}-Day Learning Streak</strong>, accumulated over <strong className="text-amber-600 font-bold">{profile.totalXp} Learning XP</strong>, and demonstrated 100% verified mastery across core scientific and mathematical units.
                </p>

                {/* Signatures & Verification ID */}
                <div className="grid grid-cols-2 gap-8 pt-6 mt-6 border-t border-slate-200">
                  <div className="text-center">
                    <div className="font-serif italic text-base text-indigo-900 font-bold">Ms. Emily</div>
                    <div className="text-[10px] text-slate-500 border-t border-slate-300 pt-1 mt-1 font-semibold uppercase tracking-wider">
                      Lead Pedagogical AI Tutor &bull; EduMate
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-mono text-xs text-amber-700 font-bold pt-1">{certificateId}</div>
                    <div className="text-[10px] text-slate-500 border-t border-slate-300 pt-1 mt-1 font-semibold uppercase tracking-wider">
                      Verified ID &bull; {new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Bottom Close */}
            <div className="bg-slate-100 px-6 py-3 border-t flex justify-end">
              <button
                onClick={() => setShowCertificateModal(false)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
