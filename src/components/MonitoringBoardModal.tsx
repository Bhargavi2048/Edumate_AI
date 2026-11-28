import React, { useState } from 'react';
import {
  Activity,
  Eye,
  HelpCircle,
  Zap,
  Smile,
  ShieldCheck,
  X,
  Sparkles,
  Heart,
  MessageCircle,
  TrendingUp,
  Brain,
  Bell
} from 'lucide-react';
import { LanguageMode } from '../types';
import { UI_TRANSLATIONS } from '../utils/translations';

interface MonitoringBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  engagementScore: number;
  confusionScore: number;
  currentExpression: 'attentive' | 'confused' | 'neutral' | 'smiling' | 'distracted';
  doubtsResolved: number;
  isDarkMode: boolean;
  languageMode: LanguageMode;
  onSimulateExpression: (expr: 'attentive' | 'confused' | 'neutral' | 'smiling' | 'distracted') => void;
  onExplainSimpler: () => void;
  onProvideAnalogy: () => void;
  onTriggerEncouragement: () => void;
}

export const MonitoringBoardModal: React.FC<MonitoringBoardModalProps> = ({
  isOpen,
  onClose,
  studentName,
  engagementScore,
  confusionScore,
  currentExpression,
  doubtsResolved,
  isDarkMode,
  languageMode,
  onSimulateExpression,
  onExplainSimpler,
  onProvideAnalogy,
  onTriggerEncouragement
}) => {
  const [notificationSent, setNotificationSent] = useState<boolean>(false);

  if (!isOpen) return null;

  const t = UI_TRANSLATIONS[languageMode] || UI_TRANSLATIONS.en;

  const handleSendEncouragingNudge = () => {
    setNotificationSent(true);
    onTriggerEncouragement();
    setTimeout(() => setNotificationSent(false), 4000);
  };

  const getStatusBadge = () => {
    if (confusionScore > 50 || currentExpression === 'confused') {
      return {
        label: t.puzzled || 'Puzzled / Confusion Detected',
        color: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
        emoji: '🤔'
      };
    }
    if (currentExpression === 'distracted') {
      return {
        label: t.distracted || 'Attention Wandering',
        color: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
        emoji: '🥱'
      };
    }
    if (currentExpression === 'smiling') {
      return {
        label: t.understood || 'Concept Understood & Confident',
        color: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
        emoji: '😊'
      };
    }
    return {
      label: t.attentive || 'Attentive & Focused',
      color: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
      emoji: '👀'
    };
  };

  const status = getStatusBadge();

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className={`w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-all ${
        isDarkMode
          ? 'bg-slate-900 border-slate-800 text-white'
          : 'bg-white border-indigo-100 text-slate-900 shadow-indigo-100/50'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-4 border-b ${
          isDarkMode ? 'border-slate-800 bg-slate-950/80' : 'border-indigo-100 bg-slate-50/80'
        }`}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base">
                  {t.monitoringTitle || 'Smart Student Monitoring & Engagement Hub'}
                </h3>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <p className="text-xs text-slate-500">
                {t.monitoringSubtitle || 'Real-time focus and confusion feedback based on student reactions'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Real-time Reaction Status Card */}
          <div className={`p-4 rounded-3xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
            isDarkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-gradient-to-r from-indigo-50/70 via-white to-cyan-50/70 border-indigo-100 shadow-sm'
          }`}>
            <div className="flex items-center gap-3.5">
              <div className="text-3xl">{status.emoji}</div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Live Reaction State
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${status.color}`}>
                    {status.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Nudge Action */}
            <button
              onClick={handleSendEncouragingNudge}
              className="px-4 py-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5 active:scale-95"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Send Gentle Nudge 🔔</span>
            </button>
          </div>

          {/* Attractive Encouraging Alert Banner (Prominent Notification for Learner) */}
          <div className={`p-5 rounded-3xl border-2 relative overflow-hidden transition-all shadow-lg ${
            confusionScore > 40
              ? 'bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-indigo-500/10 border-amber-400/50 shadow-amber-500/10'
              : 'bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-emerald-500/10 border-indigo-400/40 shadow-indigo-500/10'
          }`}>
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-indigo-500 flex items-center justify-center text-lg text-white shrink-0 shadow-md">
                ✨
              </div>
              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.learnerAlertTitle || 'Teacher Attention & Encouragement'}</span>
                  </h4>
                  {notificationSent && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 animate-pulse">
                      Nudge Sent!
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                  {`🌟 Hey ${studentName}! `}
                  {confusionScore > 40
                    ? (t.learnerAlertMessage || 'Ms. Emily noticed you might be puzzled by this step. Let us explore an exciting real-world analogy to make it crystal clear!')
                    : 'You are showing marvelous concentration! Keep following the step-by-step logic.'}
                </p>

                {/* Direct Action Pills */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    onClick={() => {
                      onProvideAnalogy();
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-amber-700 dark:text-amber-300 text-[11px] font-bold flex items-center gap-1 transition-all"
                  >
                    <span>💡</span>
                    <span>{t.btnExplainAnalogy || 'Show Real-World Analogy'}</span>
                  </button>

                  <button
                    onClick={() => {
                      onExplainSimpler();
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold flex items-center gap-1 transition-all"
                  >
                    <span>🧩</span>
                    <span>{t.btnSimplifyStep || 'Explain Step Simpler'}</span>
                  </button>

                  <button
                    onClick={onClose}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold flex items-center gap-1 transition-all"
                  >
                    <span>🚀</span>
                    <span>{t.btnReadyContinue || "I'm Ready, Let's Continue"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Live Engagement vs. Confusion Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Engagement Score */}
            <div className={`p-4 rounded-3xl border transition-colors ${
              isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200 shadow-sm'
            }`}>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-500 flex items-center gap-1.5 font-bold">
                  <Eye className="w-4 h-4 text-cyan-500" />
                  {t.engagement || 'Engagement Score'}
                </span>
                <span className="font-black text-cyan-600 dark:text-cyan-400 text-sm">
                  {engagementScore}%
                </span>
              </div>
              <div className={`w-full rounded-full h-2 overflow-hidden ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
                <div
                  className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${engagementScore}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-2">
                Active gaze, interaction rate &amp; stepper progress
              </p>
            </div>

            {/* Confusion Score */}
            <div className={`p-4 rounded-3xl border transition-colors ${
              isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200 shadow-sm'
            }`}>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-500 flex items-center gap-1.5 font-bold">
                  <HelpCircle className="w-4 h-4 text-rose-500" />
                  {t.confusion || 'Confusion Index'}
                </span>
                <span className={`font-black text-sm ${confusionScore > 50 ? 'text-rose-500' : 'text-slate-600 dark:text-slate-300'}`}>
                  {confusionScore}%
                </span>
              </div>
              <div className={`w-full rounded-full h-2 overflow-hidden ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    confusionScore > 50 ? 'bg-rose-500' : 'bg-indigo-500'
                  }`}
                  style={{ width: `${confusionScore}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-2">
                Low ratings, repeated replays &amp; brow furrow feedback
              </p>
            </div>
          </div>

          {/* Emotion Simulation / Expression Testing Pill Box */}
          <div className={`p-4 rounded-3xl border ${isDarkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50/50 border-slate-200'}`}>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                Test Tutor Empathy Reaction (Select Expression)
              </span>
              <span className="text-[10px] text-slate-400">Click to preview Ms. Emily</span>
            </div>
            <div className="grid grid-cols-4 gap-2 text-xs">
              <button
                onClick={() => onSimulateExpression('confused')}
                className={`py-2 px-2.5 rounded-2xl border flex flex-col items-center gap-1 transition-all active:scale-95 text-xs font-bold ${
                  currentExpression === 'confused'
                    ? 'bg-rose-500 text-white border-rose-500 shadow-md'
                    : 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-300 dark:border-rose-500/40 text-rose-600 dark:text-rose-300'
                }`}
              >
                <span className="text-base">🤔</span>
                <span>Puzzled</span>
              </button>
              <button
                onClick={() => onSimulateExpression('attentive')}
                className={`py-2 px-2.5 rounded-2xl border flex flex-col items-center gap-1 transition-all active:scale-95 text-xs font-bold ${
                  currentExpression === 'attentive'
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                    : 'bg-indigo-500/10 hover:bg-indigo-500/20 border-indigo-300 dark:border-indigo-500/40 text-indigo-600 dark:text-indigo-300'
                }`}
              >
                <span className="text-base">👀</span>
                <span>Attentive</span>
              </button>
              <button
                onClick={() => onSimulateExpression('smiling')}
                className={`py-2 px-2.5 rounded-2xl border flex flex-col items-center gap-1 transition-all active:scale-95 text-xs font-bold ${
                  currentExpression === 'smiling'
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                    : 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-300 dark:border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                }`}
              >
                <span className="text-base">😊</span>
                <span>Understood</span>
              </button>
              <button
                onClick={() => onSimulateExpression('distracted')}
                className={`py-2 px-2.5 rounded-2xl border flex flex-col items-center gap-1 transition-all active:scale-95 text-xs font-bold ${
                  currentExpression === 'distracted'
                    ? 'bg-amber-600 text-white border-amber-500 shadow-md'
                    : 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-300 dark:border-amber-500/40 text-amber-600 dark:text-amber-300'
                }`}
              >
                <span className="text-base">🥱</span>
                <span>Distracted</span>
              </button>
            </div>
          </div>

          {/* Real-time Activity Telemetry & Alerts Feed */}
          <div className={`p-4 rounded-3xl border space-y-2.5 ${
            isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
                Live Sensor Activity &amp; Alert Telemetry
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 font-bold border border-emerald-500/20">
                Tracking Active
              </span>
            </div>

            <div className="space-y-1.5 font-mono text-[11px]">
              <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Gaze Stability &amp; Optical Motion
                </span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {engagementScore > 80 ? 'Optimal (Direct Focus)' : 'Moderate (Searching)'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${confusionScore > 50 ? 'bg-rose-500 animate-ping' : 'bg-indigo-500'}`} />
                  Confusion &amp; Brow Flux Monitor
                </span>
                <span className={`font-bold ${confusionScore > 50 ? 'text-rose-500' : 'text-slate-600 dark:text-slate-300'}`}>
                  {confusionScore > 50 ? '⚠️ High - Intervention Recommended' : 'Low - Flow State'}
                </span>
              </div>
            </div>
          </div>

          {/* Real-time Session Metrics */}
          <div className="flex items-center justify-between text-xs px-2 text-slate-500">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              100% On-Device Private Sensing
            </span>
            <span>
              Doubts Resolved this Session: <strong className="text-cyan-600 dark:text-cyan-400">{doubtsResolved}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
