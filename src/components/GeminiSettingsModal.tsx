import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Key,
  Cpu,
  CheckCircle2,
  XCircle,
  X,
  ExternalLink,
  ShieldCheck,
  Zap,
  RefreshCw
} from 'lucide-react';
import {
  getStoredApiKey,
  setStoredApiKey,
  getStoredModel,
  setStoredModel,
  askGeminiTutor
} from '../utils/gemini';

interface GeminiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApiKeySaved: (hasKey: boolean) => void;
}

export const GeminiSettingsModal: React.FC<GeminiSettingsModalProps> = ({
  isOpen,
  onClose,
  onApiKeySaved
}) => {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gemini-1.5-flash');
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setApiKey(getStoredApiKey());
      setModel(getStoredModel());
      setTestStatus('idle');
      setTestMessage('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    setStoredApiKey(apiKey.trim());
    setStoredModel(model);
    onApiKeySaved(Boolean(apiKey.trim()));
    onClose();
  };

  const handleTestConnection = async () => {
    if (!apiKey.trim()) {
      setTestStatus('error');
      setTestMessage('Please enter an API Key first.');
      return;
    }

    setTestStatus('testing');
    setTestMessage('Connecting to Google Gemini API...');

    try {
      const response = await askGeminiTutor({
        prompt: 'Say a warm 1-sentence hello to a student as a friendly teacher.',
        apiKey: apiKey.trim(),
        language: 'en'
      });

      setTestStatus('success');
      setTestMessage(`Connected successfully! Gemini replied: "${response.slice(0, 100)}..."`);
    } catch (err: any) {
      setTestStatus('error');
      setTestMessage(err.message || 'Connection failed. Please check your API key.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-indigo-500/20 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">Connect Google Gemini API</h3>
              <p className="text-xs text-slate-400">Power your AI teacher with live reasoning & answers</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Info Banner */}
          <div className="p-3.5 bg-indigo-950/50 border border-indigo-500/30 rounded-xl text-xs text-indigo-200 leading-relaxed">
            <div className="font-semibold text-white mb-1 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Dynamic AI Teaching Powered by Gemini
            </div>
            When connected, your 3D teacher uses Gemini to answer any student question in Tamil or English, adapt analogies dynamically, and analyze student confusion.
          </div>

          {/* API Key Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-indigo-400" />
                Gemini API Key:
              </label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1"
              >
                Get Free API Key <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <input
              type="password"
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="Paste AIzaSy... here"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          {/* Model Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              Select Gemini Model:
            </label>
            <select
              value={model}
              onChange={e => setModel(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="gemini-1.5-flash">Gemini 1.5 Flash (Ultra-fast, Recommended for real-time tutoring)</option>
              <option value="gemini-2.0-flash">Gemini 2.0 Flash (Next-gen speed & multimodal reasoning)</option>
              <option value="gemini-1.5-pro">Gemini 1.5 Pro (Deep complex problem solving & STEM reasoning)</option>
            </select>
          </div>

          {/* Test Status Banner */}
          {testStatus !== 'idle' && (
            <div className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
              testStatus === 'testing'
                ? 'bg-slate-950 border-slate-800 text-slate-300'
                : testStatus === 'success'
                ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
                : 'bg-rose-950/80 border-rose-500/50 text-rose-200'
            }`}>
              {testStatus === 'testing' && <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin shrink-0 mt-0.5" />}
              {testStatus === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
              {testStatus === 'error' && <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />}
              <span className="leading-relaxed">{testMessage}</span>
            </div>
          )}

          {/* Privacy Note */}
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Stored securely in your local browser only. Never shared with third parties.</span>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={handleTestConnection}
              disabled={testStatus === 'testing' || !apiKey.trim()}
              className="px-4 py-2 rounded-xl border border-indigo-500/40 text-indigo-300 hover:bg-indigo-950/40 text-xs font-semibold transition-all disabled:opacity-40"
            >
              Test Connection
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-all"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
