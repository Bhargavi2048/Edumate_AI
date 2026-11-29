import React, { useState } from 'react';
import {
  FileText,
  Download,
  Printer,
  Copy,
  Check,
  X,
  Sparkles,
  BookOpen,
  Award,
  Zap,
  CheckCircle2,
  Share2
} from 'lucide-react';
import { ConceptStep, LanguageMode } from '../types';
import {
  extractSummaryData,
  generateUnitMarkdown,
  downloadMarkdownFile,
  printUnitSummaryPdf
} from '../utils/studySummaryExport';

interface StudySummaryExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  concept: ConceptStep;
  topicTitle: string;
  language: LanguageMode;
  studentName?: string;
  isDarkMode: boolean;
}

export const StudySummaryExportModal: React.FC<StudySummaryExportModalProps> = ({
  isOpen,
  onClose,
  concept,
  topicTitle,
  language,
  studentName = 'Student',
  isDarkMode
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const summary = extractSummaryData(concept, topicTitle, language, studentName);

  const handleCopy = () => {
    const md = generateUnitMarkdown(concept, topicTitle, language, studentName);
    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMd = () => {
    downloadMarkdownFile(concept, topicTitle, language, studentName);
  };

  const handlePrintPdf = () => {
    printUnitSummaryPdf(concept, topicTitle, language, studentName);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className={`w-full max-w-2xl max-h-[90vh] rounded-3xl border shadow-2xl flex flex-col overflow-hidden transition-all ${
        isDarkMode ? 'bg-slate-900 border-indigo-500/30 text-white' : 'bg-white border-indigo-100 text-slate-900 shadow-indigo-100/50'
      }`}>
        {/* Modal Header */}
        <div className={`p-5 border-b flex items-center justify-between transition-colors ${
          isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-gradient-to-r from-indigo-50/80 via-white to-indigo-50/80 border-indigo-100'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-indigo-600 to-cyan-400 p-0.5 shadow-md">
              <div className={`w-full h-full rounded-[14px] flex items-center justify-center ${
                isDarkMode ? 'bg-slate-950 text-indigo-400' : 'bg-white text-indigo-600'
              }`}>
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-sm md:text-base">One-Click Study Summary</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  Ready to Export
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {summary.topicTitle} &bull; {summary.title}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-2xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Action Bar */}
        <div className={`px-5 py-3 border-b flex flex-wrap items-center justify-between gap-2 text-xs transition-colors ${
          isDarkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-indigo-50'
        }`}>
          <span className="text-slate-500 dark:text-slate-400 text-[11px] font-medium hidden sm:inline">
            Export formatted notes for offline revision:
          </span>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Save as PDF */}
            <button
              onClick={handlePrintPdf}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold shadow-md transition-all active:scale-95 text-xs"
              title="Save as styled PDF or print document"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Save as PDF</span>
            </button>

            {/* Download Markdown */}
            <button
              onClick={handleDownloadMd}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border font-bold transition-all active:scale-95 text-xs ${
                isDarkMode
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-sm'
              }`}
              title="Download clean Markdown (.md) note"
            >
              <Download className="w-3.5 h-3.5 text-indigo-500" />
              <span>Download .md</span>
            </button>

            {/* Copy Clipboard */}
            <button
              onClick={handleCopy}
              className={`p-2 rounded-xl border font-semibold transition-all active:scale-95 ${
                copied
                  ? 'bg-emerald-500 text-white border-emerald-500'
                  : isDarkMode
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600 shadow-sm'
              }`}
              title="Copy markdown to clipboard"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Scrollable Summary Preview Content */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-4 text-xs md:text-sm">
          {/* Card: Core Takeaway */}
          <div className={`p-4 rounded-2xl border ${
            isDarkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50/80 border-indigo-100'
          }`}>
            <div className="flex items-center gap-1.5 font-bold text-indigo-600 dark:text-indigo-400 mb-2 uppercase text-[10px] tracking-wider">
              <Zap className="w-3.5 h-3.5" />
              <span>Key Takeaway & Core Idea</span>
            </div>
            <p className="font-semibold text-slate-800 dark:text-slate-100 leading-relaxed mb-2">
              {summary.coreIdea}
            </p>
            <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
              {summary.explanation}
            </p>
          </div>

          {/* Card: Everyday Analogy */}
          <div className={`p-4 rounded-2xl border ${
            isDarkMode ? 'bg-amber-950/20 border-amber-500/30 text-amber-200' : 'bg-amber-50/80 border-amber-200 text-amber-900'
          }`}>
            <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400 mb-1.5 uppercase text-[10px] tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Mental Model Analogy</span>
            </div>
            <p className="text-xs md:text-sm font-medium italic leading-relaxed">
              "{summary.analogy}"
            </p>
          </div>

          {/* Card: Formula & Governing Rule */}
          <div className={`p-4 rounded-2xl border ${
            isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-900 text-white'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">
                Governing Law & Formula Reference
              </span>
              <span className="text-[10px] font-mono text-slate-400">Exam Cheat Sheet</span>
            </div>
            <div className="font-mono text-xs text-cyan-300 bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              {summary.formulaOrRule}
            </div>
            <p className="mt-2 text-slate-300 text-[11px]">
              <strong>Application:</strong> {summary.whyItMatters}
            </p>
          </div>

          {/* Card: Solved Logic Verification Challenge */}
          <div className={`p-4 rounded-2xl border ${
            isDarkMode ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-emerald-50/80 border-emerald-200'
          }`}>
            <div className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400 mb-2 uppercase text-[10px] tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Solved Exam Logic Verification</span>
            </div>
            <p className="font-semibold text-slate-800 dark:text-slate-100 text-xs mb-1">
              Q: {summary.quizQuestion}
            </p>
            <p className="font-bold text-emerald-600 dark:text-emerald-400 text-xs mb-2">
              ✓ Verified Solution: {summary.quizAnswer}
            </p>
            <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
              <strong>Deductive Proof:</strong> {summary.quizExplanation}
            </p>
          </div>

          {/* Card: Teacher's Praise */}
          <div className={`p-4 rounded-2xl border ${
            isDarkMode ? 'bg-purple-950/20 border-purple-500/30 text-purple-200' : 'bg-purple-50/80 border-purple-200 text-purple-900'
          }`}>
            <div className="flex items-center gap-1.5 font-bold text-purple-600 dark:text-purple-400 mb-1 text-[10px] uppercase tracking-wider">
              <Award className="w-3.5 h-3.5" />
              <span>Teacher's Note (Ms. Emily)</span>
            </div>
            <p className="text-xs italic leading-relaxed">
              "{summary.teacherPraise}"
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className={`p-4 border-t flex items-center justify-between gap-3 transition-colors ${
          isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-indigo-100'
        }`}>
          <span className="text-[11px] text-slate-500">
            Student: <strong>{summary.studentName}</strong> &bull; {summary.dateStr}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-bold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
