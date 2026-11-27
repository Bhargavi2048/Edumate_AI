import React, { useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Languages,
  User,
  Smile,
  Award,
  BookOpen,
  Sun,
  Moon,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { StudentProfile, LanguageMode } from '../types';

interface LoginPageProps {
  onLoginSuccess: (student: StudentProfile) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}


export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginSuccess,
  isDarkMode,
  onToggleTheme
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');
  const [studentName, setStudentName] = useState('');
  const [gradeLevel, setGradeLevel] = useState('Grade 10 / High School');
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageMode>('en');
  const [selectedAvatar, setSelectedAvatar] = useState('👩‍🎓');
  const [learningGoal, setLearningGoal] = useState('');

  const createFreshStudent = (name: string, lang: LanguageMode): StudentProfile => {
    const key = 'edumate_saved_profile_' + name.trim().toLowerCase();
    const existing = localStorage.getItem(key);
    if (existing) {
      try {
        const parsed = JSON.parse(existing);
        return {
          ...parsed,
          name: name.trim(),
          preferredLanguage: lang
        };
      } catch {
        // ignore
      }
    }

    return {
      id: 'stud-' + Date.now(),
      name: name.trim(),
      avatar: selectedAvatar,
      gradeLevel,
      preferredLanguage: lang,
      totalXp: 50, // starter encouragement XP
      streakDays: 1,
      learningPace: 'gentle',
      masteredConcepts: [],
      strugglingConcepts: [],
      confusionEventsResolved: 0,
      quizzesTaken: 0,
      averageQuizScore: 100
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) return;

    const student = createFreshStudent(studentName.trim(), preferredLanguage);
    localStorage.setItem('edumate_active_student', JSON.stringify(student));
    localStorage.setItem('edumate_saved_profile_' + student.name.toLowerCase(), JSON.stringify(student));
    onLoginSuccess(student);
  };

  const handleQuickDemo = () => {
    const demoStudent = createFreshStudent('Bhargavi', preferredLanguage);
    localStorage.setItem('edumate_active_student', JSON.stringify(demoStudent));
    localStorage.setItem('edumate_saved_profile_' + demoStudent.name.toLowerCase(), JSON.stringify(demoStudent));
    onLoginSuccess(demoStudent);
  };

  return (
    <div className={`min-h-screen flex flex-col justify-center items-center p-4 md:p-8 relative overflow-hidden font-sans transition-colors duration-300 ${
      isDarkMode
        ? 'bg-slate-950 text-slate-100'
        : 'bg-gradient-to-br from-indigo-50/60 via-white to-sky-50/60 text-slate-900'
    }`}>
      {/* Top Floating Day/Night Theme Button */}
      <div className="absolute top-6 right-6 z-20">
        <button
          onClick={onToggleTheme}
          className={`px-3 py-2 rounded-2xl border text-xs font-bold transition-all flex items-center gap-2 shadow-sm ${
            isDarkMode
              ? 'bg-slate-900 border-slate-700 text-amber-300 hover:bg-slate-800'
              : 'bg-white border-indigo-100 text-amber-600 hover:bg-amber-50 shadow-indigo-100'
          }`}
          title="Toggle Day/Night Mode"
        >
          {isDarkMode ? <Sun className="w-4 h-4 fill-amber-300" /> : <Moon className="w-4 h-4 fill-amber-500 text-amber-600" />}
          <span>{isDarkMode ? 'Night Mode' : 'Day Mode'}</span>
        </button>
      </div>

      {/* Floating Animated Background Blobs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-40 pointer-events-none animate-float bg-indigo-300" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-40 pointer-events-none animate-float bg-sky-300" style={{ animationDelay: '2s' }} />

      {/* Main Container */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-8 items-center z-10">
        {/* Left Side: Presentation and Welcoming Visual */}
        <div className="md:col-span-5 flex flex-col gap-6 text-center md:text-left">
          {/* Logo */}
          <div className="flex items-center justify-center md:justify-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-indigo-600 to-cyan-400 p-0.5 shadow-lg shadow-indigo-200">
              <div className={`w-full h-full rounded-[14px] flex items-center justify-center ${
                isDarkMode ? 'bg-slate-950' : 'bg-white'
              }`}>
                <GraduationCap className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 bg-clip-text text-transparent">
                EduMate AI
              </h1>
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                Personal Learning Tutor
              </p>
            </div>
          </div>

          <div>
            <h2 className={`text-2xl md:text-3xl font-extrabold leading-snug ${
              isDarkMode ? 'text-white' : 'text-slate-900'
            }`}>
              Learn with your own <span className="text-indigo-600 dark:text-cyan-400">Animated Teacher</span>.
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
              Find exactly where you are stuck, learn in your chosen language from the ground up, and verify true conceptual understanding with interactive logic checks.
            </p>
          </div>

          {/* Value Badges */}
          <div className="space-y-3 pt-2">
            <div className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-colors text-left ${
              isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white/80 border-indigo-100 shadow-sm'
            }`}>
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 shrink-0">
                <Smile className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold">Pixar-Style Animated Teacher</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Natural voice, lip-sync, gestures, and spoken lessons in your language.</p>
              </div>
            </div>

            <div className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-colors text-left ${
              isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white/80 border-indigo-100 shadow-sm'
            }`}>
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold">4-Stage Learning Loop</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Explain ➔ Rate ➔ Logic Challenge ➔ Praise & Rewards.</p>
              </div>
            </div>

            <div className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-colors text-left ${
              isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white/80 border-indigo-100 shadow-sm'
            }`}>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold">Multilingual Spoken Lessons</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">English, தமிழ், हिन्दी, Español, Français, and తెలుగు.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Aesthetic Sign In / Registration Card */}
        <div className={`md:col-span-7 rounded-3xl p-6 md:p-8 border shadow-xl backdrop-blur-xl transition-all ${
          isDarkMode
            ? 'bg-slate-900/90 border-slate-800'
            : 'bg-white/95 border-indigo-100 shadow-indigo-100/60'
        }`}>
          {/* Mode Switcher Tabs */}
          <div className={`flex p-1 rounded-2xl border mb-6 ${
            isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-100/80 border-slate-200'
          }`}>
            <button
              onClick={() => setAuthMode('signin')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                authMode === 'signin'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Sign In to Learning Studio
            </button>
            <button
              onClick={() => setAuthMode('register')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                authMode === 'register'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              New Student Registration
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Student Name */}
            <div>
              <label className="block text-xs font-bold mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-indigo-500" />
                Student Name / Username:
              </label>
              <input
                type="text"
                value={studentName}
                onChange={e => setStudentName(e.target.value)}
                placeholder="Enter your name (e.g. Bhargavi)"
                required
                className={`w-full border rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all ${
                  isDarkMode
                    ? 'bg-slate-950 border-slate-700 text-white placeholder-slate-600'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>


            {/* Grade & Language */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1.5">
                  Academic Level:
                </label>
                <select
                  value={gradeLevel}
                  onChange={e => setGradeLevel(e.target.value)}
                  className={`w-full border rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all ${
                    isDarkMode
                      ? 'bg-slate-950 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="Middle School (Grade 6-8)">Middle School (Grade 6-8)</option>
                  <option value="Grade 10 / High School">Grade 10 / High School</option>
                  <option value="Grade 12 / Higher Secondary">Grade 12 / Higher Secondary</option>
                  <option value="College / University">College / University</option>
                  <option value="Lifelong Explorer">Lifelong Explorer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5 flex items-center gap-1">
                  <Languages className="w-3.5 h-3.5 text-cyan-500" />
                  Preferred Language:
                </label>
                <select
                  value={preferredLanguage}
                  onChange={e => setPreferredLanguage(e.target.value as LanguageMode)}
                  className={`w-full border rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all ${
                    isDarkMode
                      ? 'bg-slate-950 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="en">English (Global)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="es">Español (Spanish)</option>
                  <option value="fr">Français (French)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                </select>
              </div>
            </div>

            {/* Primary Learning Goal */}
            <div>
              <label className="block text-xs font-bold mb-1.5">
                Primary Goal:
              </label>
              <input
                type="text"
                value={learningGoal}
                onChange={e => setLearningGoal(e.target.value)}
                placeholder="e.g. Master Science & Math fundamentals"
                className={`w-full border rounded-xl px-4 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all ${
                  isDarkMode
                    ? 'bg-slate-950 border-slate-700 text-white placeholder-slate-600'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white rounded-2xl text-xs font-bold shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 group mt-2"
            >
              <span>{authMode === 'signin' ? (studentName.trim() ? `Enter Classroom as ${studentName.trim()}` : 'Enter Classroom') : 'Create Account & Begin Lessons'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          {/* Quick Demo Login Option */}
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-center">
            <span className="text-xs text-slate-500">Want to start immediately with one click?</span>
            <button
              onClick={handleQuickDemo}
              className={`w-full mt-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 border ${
                isDarkMode
                  ? 'bg-slate-950 hover:bg-slate-800 border-indigo-500/30 text-indigo-300'
                  : 'bg-indigo-50/70 hover:bg-indigo-100 border-indigo-200 text-indigo-700'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>1-Click Quick Demo Login (Bhargavi &bull; Grade 10)</span>
            </button>
          </div>

          <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Profile and learning path persist automatically in your browser</span>
          </div>
        </div>
      </div>
    </div>
  );
};
