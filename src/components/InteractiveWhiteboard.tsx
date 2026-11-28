import React, { useRef, useState } from 'react';
import {
  PenTool,
  Eraser,
  RotateCcw,
  Sparkles,
  Layers,
  Code,
  Sliders,
  CheckCircle,
  ArrowRight,
  Sun,
  Droplets,
  Wind,
  Flame,
  Scale,
  Camera
} from 'lucide-react';
import { WhiteboardStep, LanguageMode } from '../types';
import { UI_TRANSLATIONS } from '../utils/translations';

interface InteractiveWhiteboardProps {
  currentStep: WhiteboardStep;
  topicTitle: string;
  conceptTitle: string;
  isDarkMode?: boolean;
  languageMode?: LanguageMode;
  onOpenDiagramVision?: () => void;
}

export const InteractiveWhiteboard: React.FC<InteractiveWhiteboardProps> = ({
  currentStep,
  topicTitle,
  conceptTitle,
  isDarkMode = false,
  languageMode = 'en',
  onOpenDiagramVision
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeTool, setActiveTool] = useState<'pen' | 'highlighter' | 'eraser'>('pen');
  const [penColor, setPenColor] = useState<string>('#3b82f6');
  const [isDrawing, setIsDrawing] = useState<boolean>(false);

  // Interactive controls for Photosynthesis diagram
  const [activePhotoStage, setActivePhotoStage] = useState<'sunlight' | 'water' | 'carbon' | 'glucose'>('sunlight');

  // Interactive controls for Algebra balance scale diagram
  const [algebraXVal, setAlgebraXVal] = useState<number>(3); // Balanced at 5

  // Interactive controls for Physics F = ma
  const [interactiveForce, setInteractiveForce] = useState<number>(30);
  const [interactiveMass, setInteractiveMass] = useState<number>(6);

  // Interactive controls for Discrete Mathematics & Logic
  const [boolP, setBoolP] = useState<boolean>(true);
  const [boolQ, setBoolQ] = useState<boolean>(false);
  const [activeSetOp, setActiveSetOp] = useState<'intersect' | 'union' | 'diffA' | 'diffB'>('intersect');
  const [activeDiscreteTab, setActiveDiscreteTab] = useState<'truth_table' | 'venn' | 'graph'>('truth_table');

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (activeTool === 'pen') {
      ctx.strokeStyle = penColor;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 1.0;
    } else if (activeTool === 'highlighter') {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 16;
      ctx.globalAlpha = 0.4;
    } else if (activeTool === 'eraser') {
      ctx.clearRect(x - 12, y - 12, 24, 24);
      return;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  // Render deeply appealing scientific and mathematical visual diagrams
  const renderVisualContent = () => {
    const data = currentStep.data;

    const allTitles = (currentStep.title + ' ' + topicTitle + ' ' + conceptTitle).toLowerCase();
    const isPhotosynthesis = allTitles.includes('photo') || allTitles.includes('plant') || allTitles.includes('chloroplast');

    const isDiscreteMath =
      currentStep.type === 'discrete_math' ||
      currentStep.type === 'truth_table' ||
      currentStep.type === 'venn' ||
      currentStep.type === 'graph' ||
      allTitles.includes('discrete') ||
      allTitles.includes('truth table') ||
      allTitles.includes('logic') ||
      allTitles.includes('proposition') ||
      allTitles.includes('set theory') ||
      allTitles.includes('venn') ||
      allTitles.includes('induction') ||
      allTitles.includes('graph theory') ||
      allTitles.includes('boolean');

    // DIAGRAM TYPE 0: DISCRETE MATHEMATICS & PROPOSITIONAL LOGIC VISUALIZER
    if (isDiscreteMath) {
      // Dynamic logic operations evaluation
      const notP = !boolP;
      const notQ = !boolQ;
      const pAndQ = boolP && boolQ;
      const pOrQ = boolP || boolQ;
      const pImpliesQ = !boolP || boolQ; // F only when T -> F
      const pIffQ = boolP === boolQ;
      const pXorQ = boolP !== boolQ;

      // Determine initial sub-tab based on unit data or state
      const defaultTab = data?.diagramCategory === 'venn' || allTitles.includes('venn') || allTitles.includes('set')
        ? 'venn'
        : data?.diagramCategory === 'graph' || allTitles.includes('graph') || allTitles.includes('tree')
        ? 'graph'
        : 'truth_table';

      const currentTab = activeDiscreteTab || defaultTab;

      return (
        <div className="flex flex-col h-full justify-between p-4 sm:p-6 overflow-y-auto">
          {/* Header & Sub-Tab Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <span className="px-3 py-1 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-bold uppercase tracking-wider border border-indigo-500/20">
                Interactive Discrete Mathematics Lab
              </span>
              <h4 className={`text-base sm:text-lg font-black mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {currentStep.title}
              </h4>
            </div>

            {/* Mode Selector Tabs */}
            <div className="flex items-center gap-1 p-1 rounded-2xl border text-xs font-bold bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setActiveDiscreteTab('truth_table')}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  currentTab === 'truth_table' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                📊 Truth Table
              </button>
              <button
                onClick={() => setActiveDiscreteTab('venn')}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  currentTab === 'venn' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                ⭕ Sets &amp; Venn
              </button>
              <button
                onClick={() => setActiveDiscreteTab('graph')}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  currentTab === 'graph' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                🕸️ Graph Theory
              </button>
            </div>
          </div>

          {/* TAB 1: INTERACTIVE TRUTH TABLE & PROPOSITIONAL LOGIC GATES */}
          {currentTab === 'truth_table' && (
            <div className="space-y-3">
              {/* Interactive Variable Controls Box */}
              <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
                isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">Variable P:</span>
                    <button
                      onClick={() => setBoolP(!boolP)}
                      className={`px-3 py-1 rounded-xl text-xs font-black transition-all shadow-sm ${
                        boolP
                          ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                          : 'bg-rose-500 text-white shadow-rose-500/20'
                      }`}
                    >
                      P = {boolP ? 'TRUE (1)' : 'FALSE (0)'}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">Variable Q:</span>
                    <button
                      onClick={() => setBoolQ(!boolQ)}
                      className={`px-3 py-1 rounded-xl text-xs font-black transition-all shadow-sm ${
                        boolQ
                          ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                          : 'bg-rose-500 text-white shadow-rose-500/20'
                      }`}
                    >
                      Q = {boolQ ? 'TRUE (1)' : 'FALSE (0)'}
                    </button>
                  </div>
                </div>

                <div className="text-xs text-slate-500 font-mono">
                  Active State: <span className="text-indigo-600 font-bold">{boolP ? 'T' : 'F'}, {boolQ ? 'T' : 'F'}</span>
                </div>
              </div>

              {/* Dynamic Logic Evaluator Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className={`p-3 rounded-2xl border text-center transition-all ${
                  pAndQ ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300' : isDarkMode ? 'bg-slate-900/60 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
                }`}>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Conjunction (AND)</div>
                  <div className="font-mono text-sm font-black mt-1">P ∧ Q</div>
                  <div className={`text-base font-black mt-0.5 ${pAndQ ? 'text-emerald-500' : 'text-slate-400'}`}>
                    {pAndQ ? 'TRUE ✓' : 'FALSE ✗'}
                  </div>
                </div>

                <div className={`p-3 rounded-2xl border text-center transition-all ${
                  pOrQ ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300' : isDarkMode ? 'bg-slate-900/60 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
                }`}>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Disjunction (OR)</div>
                  <div className="font-mono text-sm font-black mt-1">P ∨ Q</div>
                  <div className={`text-base font-black mt-0.5 ${pOrQ ? 'text-emerald-500' : 'text-slate-400'}`}>
                    {pOrQ ? 'TRUE ✓' : 'FALSE ✗'}
                  </div>
                </div>

                <div className={`p-3 rounded-2xl border text-center transition-all ${
                  pImpliesQ ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/15 border-rose-500/40 text-rose-600 dark:text-rose-400'
                }`}>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Implication (IF...THEN)</div>
                  <div className="font-mono text-sm font-black mt-1">P → Q</div>
                  <div className={`text-base font-black mt-0.5 ${pImpliesQ ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {pImpliesQ ? 'TRUE ✓' : 'FALSE ✗'}
                  </div>
                </div>

                <div className={`p-3 rounded-2xl border text-center transition-all ${
                  pIffQ ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300' : isDarkMode ? 'bg-slate-900/60 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
                }`}>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Equivalence (IFF)</div>
                  <div className="font-mono text-sm font-black mt-1">P ↔ Q</div>
                  <div className={`text-base font-black mt-0.5 ${pIffQ ? 'text-emerald-500' : 'text-slate-400'}`}>
                    {pIffQ ? 'TRUE ✓' : 'FALSE ✗'}
                  </div>
                </div>
              </div>

              {/* Truth Table Grid with Dynamic Active Row Highlight */}
              <div className={`rounded-2xl border overflow-hidden ${
                isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
              }`}>
                <table className="w-full text-xs text-left">
                  <thead className={`text-[11px] uppercase tracking-wider font-bold border-b ${
                    isDarkMode ? 'bg-slate-900 text-slate-400 border-slate-800' : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}>
                    <tr>
                      <th className="py-2.5 px-3">P</th>
                      <th className="py-2.5 px-3">Q</th>
                      <th className="py-2.5 px-3 font-mono">¬P</th>
                      <th className="py-2.5 px-3 font-mono">P ∧ Q</th>
                      <th className="py-2.5 px-3 font-mono">P ∨ Q</th>
                      <th className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">P → Q</th>
                      <th className="py-2.5 px-3 font-mono">P ↔ Q</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
                    {[
                      { p: true, q: true, notP: 'F', and: 'T', or: 'T', imp: 'T', iff: 'T' },
                      { p: true, q: false, notP: 'F', and: 'F', or: 'T', imp: 'F', iff: 'F' },
                      { p: false, q: true, notP: 'T', and: 'F', or: 'T', imp: 'T', iff: 'F' },
                      { p: false, q: false, notP: 'T', and: 'F', or: 'F', imp: 'T', iff: 'T' }
                    ].map((row, idx) => {
                      const isActive = boolP === row.p && boolQ === row.q;
                      return (
                        <tr
                          key={idx}
                          className={`transition-colors ${
                            isActive
                              ? 'bg-indigo-500/20 font-black text-indigo-700 dark:text-indigo-300'
                              : isDarkMode ? 'hover:bg-slate-900/40 text-slate-300' : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <td className="py-2 px-3">{row.p ? 'T' : 'F'} {isActive && '👈'}</td>
                          <td className="py-2 px-3">{row.q ? 'T' : 'F'}</td>
                          <td className="py-2 px-3">{row.notP}</td>
                          <td className="py-2 px-3">{row.and}</td>
                          <td className="py-2 px-3">{row.or}</td>
                          <td className={`py-2 px-3 font-bold ${row.imp === 'F' ? 'text-rose-500' : 'text-emerald-500'}`}>{row.imp}</td>
                          <td className="py-2 px-3">{row.iff}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: INTERACTIVE SET THEORY VENN DIAGRAM */}
          {currentTab === 'venn' && (
            <div className="space-y-3">
              {/* Region Filter Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Highlight Operation:</span>
                <button
                  onClick={() => setActiveSetOp('intersect')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeSetOp === 'intersect' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Intersection (A ∩ B)
                </button>
                <button
                  onClick={() => setActiveSetOp('union')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeSetOp === 'union' ? 'bg-cyan-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Union (A ∪ B)
                </button>
                <button
                  onClick={() => setActiveSetOp('diffA')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeSetOp === 'diffA' ? 'bg-amber-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Difference (A \ B)
                </button>
                <button
                  onClick={() => setActiveSetOp('diffB')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeSetOp === 'diffB' ? 'bg-rose-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Difference (B \ A)
                </button>
              </div>

              {/* SVG VENN DIAGRAM */}
              <div className={`p-4 rounded-3xl border flex items-center justify-center ${
                isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
              }`}>
                <svg viewBox="0 0 500 220" className="w-full max-w-md select-none">
                  <defs>
                    <clipPath id="circleA-clip">
                      <circle cx="190" cy="110" r="85" />
                    </clipPath>
                    <clipPath id="circleB-clip">
                      <circle cx="310" cy="110" r="85" />
                    </clipPath>
                  </defs>

                  {/* Universal Set Rectangle */}
                  <rect x="20" y="10" width="460" height="200" rx="16" fill="none" stroke={isDarkMode ? '#334155' : '#e2e8f0'} strokeWidth="2" strokeDasharray="4 4" />
                  <text x="40" y="32" fill="#64748b" fontSize="11" fontWeight="bold">Universal Set (U)</text>

                  {/* Set A Circle */}
                  <circle
                    cx="190"
                    cy="110"
                    r="85"
                    fill={activeSetOp === 'union' || activeSetOp === 'diffA' ? '#6366f1' : '#6366f1'}
                    fillOpacity={activeSetOp === 'diffA' ? '0.45' : activeSetOp === 'union' ? '0.35' : '0.15'}
                    stroke="#6366f1"
                    strokeWidth="3"
                  />

                  {/* Set B Circle */}
                  <circle
                    cx="310"
                    cy="110"
                    r="85"
                    fill={activeSetOp === 'union' || activeSetOp === 'diffB' ? '#06b6d4' : '#06b6d4'}
                    fillOpacity={activeSetOp === 'diffB' ? '0.45' : activeSetOp === 'union' ? '0.35' : '0.15'}
                    stroke="#06b6d4"
                    strokeWidth="3"
                  />

                  {/* Intersection Shading Overlay */}
                  <circle
                    cx="190"
                    cy="110"
                    r="85"
                    clipPath="url(#circleB-clip)"
                    fill={activeSetOp === 'intersect' ? '#10b981' : activeSetOp === 'union' ? '#6366f1' : '#0f172a'}
                    fillOpacity={activeSetOp === 'intersect' ? '0.65' : activeSetOp === 'union' ? '0.45' : '0.05'}
                  />

                  {/* Labels */}
                  <text x="140" y="80" fill="#6366f1" fontSize="14" fontWeight="black">Set A</text>
                  <text x="140" y="115" fill="#6366f1" fontSize="11" opacity="0.8">1, 2, 5</text>

                  <text x="340" y="80" fill="#06b6d4" fontSize="14" fontWeight="black">Set B</text>
                  <text x="340" y="115" fill="#06b6d4" fontSize="11" opacity="0.8">6, 7, 8</text>

                  <text x="250" y="105" textAnchor="middle" fill={activeSetOp === 'intersect' ? '#10b981' : '#334155'} fontSize="13" fontWeight="black">
                    A ∩ B
                  </text>
                  <text x="250" y="125" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="bold">3, 4</text>
                </svg>
              </div>

              {/* Explanatory Formula */}
              <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs flex items-center justify-between">
                <span className="font-mono text-indigo-700 dark:text-indigo-300 font-bold">
                  {activeSetOp === 'intersect' && 'A ∩ B = { x | x ∈ A and x ∈ B } = { 3, 4 }'}
                  {activeSetOp === 'union' && 'A ∪ B = { x | x ∈ A or x ∈ B } = { 1, 2, 3, 4, 5, 6, 7, 8 }'}
                  {activeSetOp === 'diffA' && 'A \\ B = { x | x ∈ A and x ∉ B } = { 1, 2, 5 }'}
                  {activeSetOp === 'diffB' && 'B \\ A = { x | x ∈ B and x ∉ A } = { 6, 7, 8 }'}
                </span>
                <span className="text-[10px] text-slate-500">Inclusion-Exclusion Principle</span>
              </div>
            </div>
          )}

          {/* TAB 3: GRAPH THEORY NETWORK VISUALIZER */}
          {currentTab === 'graph' && (
            <div className="space-y-3">
              <div className={`p-4 rounded-3xl border ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                <svg viewBox="0 0 520 200" className="w-full max-w-lg mx-auto select-none">
                  {/* Edges */}
                  <line x1="80" y1="100" x2="220" y2="40" stroke="#6366f1" strokeWidth="3" />
                  <text x="140" y="60" fill="#6366f1" fontSize="10" fontWeight="bold">w = 4</text>

                  <line x1="80" y1="100" x2="220" y2="160" stroke="#10b981" strokeWidth="4" />
                  <text x="140" y="145" fill="#10b981" fontSize="11" fontWeight="black">w = 2 (Best)</text>

                  <line x1="220" y1="40" x2="420" y2="100" stroke="#6366f1" strokeWidth="3" />
                  <text x="330" y="60" fill="#6366f1" fontSize="10" fontWeight="bold">w = 5</text>

                  <line x1="220" y1="160" x2="420" y2="100" stroke="#10b981" strokeWidth="4" />
                  <text x="330" y="145" fill="#10b981" fontSize="11" fontWeight="black">w = 1 (Best)</text>

                  <line x1="220" y1="40" x2="220" y2="160" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 3" />
                  <text x="230" y="105" fill="#94a3b8" fontSize="9">w = 3</text>

                  {/* Nodes */}
                  <g transform="translate(80, 100)">
                    <circle cx="0" cy="0" r="22" fill="#6366f1" stroke="#818cf8" strokeWidth="3" />
                    <text x="0" y="4" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">V₁</text>
                    <text x="0" y="34" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="bold">Start</text>
                  </g>

                  <g transform="translate(220, 40)">
                    <circle cx="0" cy="0" r="22" fill="#0ea5e9" stroke="#38bdf8" strokeWidth="3" />
                    <text x="0" y="4" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">V₂</text>
                  </g>

                  <g transform="translate(220, 160)">
                    <circle cx="0" cy="0" r="22" fill="#10b981" stroke="#34d399" strokeWidth="3" />
                    <text x="0" y="4" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">V₃</text>
                    <text x="0" y="34" textAnchor="middle" fill="#10b981" fontSize="9" fontWeight="bold">Shortest</text>
                  </g>

                  <g transform="translate(420, 100)">
                    <circle cx="0" cy="0" r="22" fill="#f59e0b" stroke="#fbbf24" strokeWidth="3" />
                    <text x="0" y="4" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">V₄</text>
                    <text x="0" y="34" textAnchor="middle" fill="#f59e0b" fontSize="9" fontWeight="bold">Goal</text>
                  </g>
                </svg>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className={`p-2.5 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="font-bold text-indigo-500">Handshaking Lemma:</span>
                  <p className="font-mono text-[11px] text-slate-500">Σ degree(v) = 2|E| (Every edge connects 2 vertices)</p>
                </div>
                <div className={`p-2.5 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="font-bold text-emerald-500">Dijkstra Shortest Path:</span>
                  <p className="font-mono text-[11px] text-slate-500">V₁ ➔ V₃ ➔ V₄ (Total Cost: 2 + 1 = 3) ✓</p>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // DIAGRAM TYPE 1: BIOLOGY / PHOTOSYNTHESIS ANATOMICAL SOLAR REACTOR DIAGRAM
    if (currentStep.type === 'diagram' && data.inputs && data.processor && isPhotosynthesis) {
      return (
        <div className="flex flex-col h-full justify-between p-4 sm:p-6 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="px-3 py-1 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
                Interactive Biological Mechanism Diagram
              </span>
              <h4 className={`text-base sm:text-lg font-black mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {currentStep.title} &bull; Plant Solar Factory
              </h4>
            </div>

            {/* Stage Selector Pills */}
            <div className="hidden sm:flex items-center gap-1.5 p-1 rounded-2xl border text-xs font-bold bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setActivePhotoStage('sunlight')}
                className={`px-2.5 py-1 rounded-xl transition-all ${
                  activePhotoStage === 'sunlight' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'text-slate-500'
                }`}
              >
                1. Sun
              </button>
              <button
                onClick={() => setActivePhotoStage('water')}
                className={`px-2.5 py-1 rounded-xl transition-all ${
                  activePhotoStage === 'water' ? 'bg-cyan-500 text-white shadow-sm' : 'text-slate-500'
                }`}
              >
                2. Water
              </button>
              <button
                onClick={() => setActivePhotoStage('carbon')}
                className={`px-2.5 py-1 rounded-xl transition-all ${
                  activePhotoStage === 'carbon' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500'
                }`}
              >
                3. CO₂
              </button>
              <button
                onClick={() => setActivePhotoStage('glucose')}
                className={`px-2.5 py-1 rounded-xl transition-all ${
                  activePhotoStage === 'glucose' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500'
                }`}
              >
                4. Sugar (C₆H₁₂O₆)
              </button>
            </div>
          </div>

          {/* MAIN ILLUSTRATED SCIENTIFIC SVG DIAGRAM */}
          <div className={`relative rounded-3xl border p-4 sm:p-5 shadow-lg overflow-hidden transition-all ${
            isDarkMode
              ? 'bg-gradient-to-br from-slate-950 via-emerald-950/20 to-slate-950 border-emerald-500/30'
              : 'bg-gradient-to-br from-emerald-50/50 via-white to-indigo-50/50 border-emerald-200'
          }`}>
            <svg viewBox="0 0 680 280" className="w-full h-56 sm:h-64 select-none">
              {/* Sun & Light Photons */}
              <g transform="translate(60, 45)">
                <circle cx="0" cy="0" r="26" fill="#f59e0b" className="animate-pulse" />
                <circle cx="0" cy="0" r="34" fill="#fbbf24" opacity="0.3" />
                {/* Sun rays */}
                {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                  <line
                    key={i}
                    x1={Math.cos((angle * Math.PI) / 180) * 38}
                    y1={Math.sin((angle * Math.PI) / 180) * 38}
                    x2={Math.cos((angle * Math.PI) / 180) * 48}
                    y2={Math.sin((angle * Math.PI) / 180) * 48}
                    stroke="#f59e0b"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                ))}
                <text x="0" y="4" textAnchor="middle" fill="#78350f" fontSize="11" fontWeight="bold">SUN</text>
                {/* Sunlight light ray beam traveling down to leaf */}
                <path
                  d="M 25 25 L 140 100"
                  stroke="#fbbf24"
                  strokeWidth="3.5"
                  strokeDasharray="6 4"
                  className="animate-pulse"
                />
                <text x="95" y="55" fill="#d97706" fontSize="10" fontWeight="bold">Photons (hν)</text>
              </g>

              {/* Botanical Leaf Anatomy Outline */}
              <g transform="translate(180, 40)">
                {/* Outer leaf membrane */}
                <path
                  d="M 20 110 C 70 20, 260 20, 320 100 C 260 190, 70 190, 20 110 Z"
                  fill={isDarkMode ? '#064e3b' : '#dcfce7'}
                  stroke="#10b981"
                  strokeWidth="3"
                />
                {/* Leaf Central Vein (Xylem delivering H2O) */}
                <path
                  d="M 20 110 C 120 105, 230 105, 320 100"
                  stroke="#0284c7"
                  strokeWidth="3"
                  strokeDasharray="4 3"
                />
                <text x="170" y="38" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="bold">
                  PLANT LEAF CROSS-SECTION
                </text>

                {/* Stomata Pore (Taking in CO2) */}
                <g transform="translate(45, 145)">
                  <ellipse cx="0" cy="0" rx="14" ry="8" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
                  <ellipse cx="0" cy="0" rx="6" ry="4" fill="#0f172a" />
                  <text x="0" y="18" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="bold">Stomata Pore</text>
                  {/* CO2 entering */}
                  <path d="M -40 20 L -10 5" stroke="#64748b" strokeWidth="2" strokeDasharray="3 2" />
                  <text x="-45" y="32" fill="#475569" fontSize="10" fontWeight="bold">CO₂ In</text>
                </g>

                {/* Zoomed Chloroplast Reactor */}
                <g transform="translate(180, 105)">
                  <ellipse cx="0" cy="0" rx="65" ry="42" fill={isDarkMode ? '#065f46' : '#86efac'} stroke="#059669" strokeWidth="2.5" />
                  <text x="0" y="-24" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="extrabold">
                    CHLOROPLAST
                  </text>

                  {/* Thylakoid Stacks (Granum) */}
                  <g transform="translate(-32, -4)">
                    <rect x="-12" y="-12" width="24" height="6" rx="3" fill="#15803d" />
                    <rect x="-12" y="-4" width="24" height="6" rx="3" fill="#15803d" />
                    <rect x="-12" y="4" width="24" height="6" rx="3" fill="#15803d" />
                    <rect x="-12" y="12" width="24" height="6" rx="3" fill="#15803d" />
                    <text x="0" y="26" textAnchor="middle" fill="#166534" fontSize="8" fontWeight="bold">Thylakoid</text>
                  </g>

                  {/* Reaction Arrow */}
                  <path d="M -10 0 L 12 0" stroke="#047857" strokeWidth="2.5" markerEnd="url(#arrow)" />

                  {/* Calvin Cycle Circle */}
                  <g transform="translate(32, 0)">
                    <circle cx="0" cy="0" r="16" fill="none" stroke="#6366f1" strokeWidth="2" strokeDasharray="4 2" />
                    <text x="0" y="3" textAnchor="middle" fill="#4f46e5" fontSize="7.5" fontWeight="bold">Calvin Cycle</text>
                  </g>
                </g>
              </g>

              {/* Water Inflow (H2O) from Roots */}
              <g transform="translate(90, 220)">
                <path d="M 0 0 C 40 -10, 80 -30, 110 -65" fill="none" stroke="#0ea5e9" strokeWidth="3" strokeDasharray="5 3" />
                <circle cx="0" cy="0" r="14" fill="#0284c7" />
                <text x="0" y="4" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold">H₂O</text>
                <text x="0" y="24" textAnchor="middle" fill="#0284c7" fontSize="9" fontWeight="bold">Roots Water</text>
              </g>

              {/* Life-sustaining Outputs (Glucose & Oxygen) */}
              <g transform="translate(565, 85)">
                {/* Glucose Box */}
                <rect x="-45" y="-20" width="90" height="40" rx="12" fill="#6366f1" stroke="#818cf8" strokeWidth="2" />
                <text x="0" y="-3" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold">GLUCOSE</text>
                <text x="0" y="11" textAnchor="middle" fill="#c7d2fe" fontSize="9" fontFamily="monospace">C₆H₁₂O₆</text>
                {/* Connecting arrow from leaf to glucose */}
                <path d="M -90 15 L -50 0" stroke="#6366f1" strokeWidth="2.5" />
              </g>

              <g transform="translate(565, 175)">
                {/* Oxygen Bubbles */}
                <circle cx="-15" cy="0" r="18" fill="#10b981" stroke="#34d399" strokeWidth="2" />
                <text x="-15" y="4" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold">O₂</text>
                <circle cx="15" cy="-8" r="12" fill="#34d399" opacity="0.8" />
                <text x="15" y="-4" textAnchor="middle" fill="#064e3b" fontSize="8" fontWeight="bold">O₂</text>
                <text x="0" y="26" textAnchor="middle" fill="#059669" fontSize="9" fontWeight="bold">Pure Breathable Oxygen</text>
              </g>
            </svg>

            {/* Interactive Stage Highlight Explanation Banner */}
            <div className={`mt-3 p-3 rounded-2xl border flex items-center justify-between text-xs ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-emerald-100 text-slate-800 shadow-sm'
            }`}>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  {activePhotoStage === 'sunlight' && '1. Sunlight energy is trapped by chlorophyll pigments inside thylakoid membranes.'}
                  {activePhotoStage === 'water' && '2. Water (H₂O) absorbed from roots is split into hydrogen and oxygen (O₂) gas.'}
                  {activePhotoStage === 'carbon' && '3. Carbon dioxide (CO₂) enters leaf stomata pores and gets fixed into carbon chains.'}
                  {activePhotoStage === 'glucose' && '4. The Calvin cycle bonds carbon, hydrogen, and oxygen into energy-rich Glucose sugar!'}
                </span>
              </div>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 hidden sm:inline">Active Mechanism</span>
            </div>
          </div>

          {/* Balanced Chemical Equation Strip */}
          <div className={`mt-3 p-3 rounded-2xl border text-center ${
            isDarkMode ? 'bg-slate-900/90 border-indigo-500/30' : 'bg-indigo-50/70 border-indigo-200 shadow-sm'
          }`}>
            <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider block mb-0.5">
              Balanced Chemical Stoichiometry
            </span>
            <div className="text-sm sm:text-base font-mono font-bold text-indigo-700 dark:text-indigo-200 tracking-wide">
              6CO₂ + 6H₂O + <span className="text-amber-500">Light (hν)</span> ➔ C₆H₁₂O₆ + 6O₂
            </div>
          </div>
        </div>
      );
    }

    // DIAGRAM TYPE 2: ALGEBRA INTERACTIVE MECHANICAL BALANCE SCALE DIAGRAM
    if (currentStep.title.toLowerCase().includes('equation') || currentStep.title.toLowerCase().includes('algebra') || data.equation) {
      const isBalanced = algebraXVal === 5;
      const tiltAngle = (algebraXVal - 5) * 4; // negative tilts left, positive tilts right

      return (
        <div className="flex flex-col h-full justify-between p-4 sm:p-6 overflow-y-auto">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="px-3 py-1 bg-amber-500/15 text-amber-600 dark:text-amber-400 rounded-full text-xs font-bold uppercase tracking-wider border border-amber-500/20">
                Physical Mechanical Balance Scale
              </span>
              <h4 className={`text-base sm:text-lg font-black mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                Balancing 2x + 5 = 15
              </h4>
            </div>
            <div className={`px-3 py-1 rounded-xl border text-xs font-mono font-bold ${
              isBalanced
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500 animate-pulse'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-600'
            }`}>
              {isBalanced ? '✓ PERFECTLY BALANCED (x = 5)' : `Scale Imbalanced (x = ${algebraXVal})`}
            </div>
          </div>

          {/* SVG BALANCE SCALE DIAGRAM */}
          <div className={`rounded-3xl border p-4 shadow-lg ${
            isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <svg viewBox="0 0 600 220" className="w-full h-52 select-none">
              {/* Scale Stand / Base */}
              <polygon points="300,180 270,210 330,210" fill={isDarkMode ? '#475569' : '#94a3b8'} />
              <rect x="296" y="55" width="8" height="130" fill={isDarkMode ? '#64748b' : '#cbd5e1'} rx="2" />
              {/* Fulcrum Pivot Circle */}
              <circle cx="300" cy="55" r="9" fill="#f59e0b" />

              {/* Tilting Beam */}
              <g transform={`rotate(${tiltAngle}, 300, 55)`}>
                {/* Horizontal Beam */}
                <rect x="80" y="52" width="440" height="6" fill="#f59e0b" rx="3" />

                {/* Left Pan Suspension Strings & Pan (Holding 2x + 5) */}
                <g transform="translate(130, 55)">
                  <line x1="0" y1="0" x2="-35" y2="60" stroke="#94a3b8" strokeWidth="2" />
                  <line x1="0" y1="0" x2="35" y2="60" stroke="#94a3b8" strokeWidth="2" />
                  {/* Left Pan Dish */}
                  <path d="M -45 60 Q 0 80 45 60 Z" fill="#3b82f6" />
                  {/* Weight contents on Left Pan */}
                  <rect x="-35" y="32" width="28" height="26" rx="4" fill="#6366f1" />
                  <text x="-21" y="49" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">2x</text>
                  <rect x="2" y="38" width="22" height="20" rx="4" fill="#fbbf24" />
                  <text x="13" y="52" textAnchor="middle" fill="#78350f" fontSize="10" fontWeight="bold">+5</text>
                  <text x="0" y="85" textAnchor="middle" fill="#3b82f6" fontSize="11" fontWeight="bold">
                    Left: 2({algebraXVal}) + 5 = {2 * algebraXVal + 5}
                  </text>
                </g>

                {/* Right Pan Suspension Strings & Pan (Holding 15) */}
                <g transform="translate(470, 55)">
                  <line x1="0" y1="0" x2="-35" y2="60" stroke="#94a3b8" strokeWidth="2" />
                  <line x1="0" y1="0" x2="35" y2="60" stroke="#94a3b8" strokeWidth="2" />
                  {/* Right Pan Dish */}
                  <path d="M -45 60 Q 0 80 45 60 Z" fill="#10b981" />
                  {/* Weight on Right Pan */}
                  <rect x="-25" y="32" width="50" height="26" rx="4" fill="#10b981" />
                  <text x="0" y="49" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">15 kg</text>
                  <text x="0" y="85" textAnchor="middle" fill="#10b981" fontSize="11" fontWeight="bold">
                    Right: 15
                  </text>
                </g>
              </g>
            </svg>

            {/* Slider to interactively adjust x */}
            <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs font-bold mb-1">
                <span>Test Value for Variable x:</span>
                <span className={`font-mono text-sm ${isBalanced ? 'text-emerald-500 font-black' : 'text-indigo-600'}`}>
                  x = {algebraXVal} {isBalanced && '🎉 (Correct Solution!)'}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="9"
                value={algebraXVal}
                onChange={e => setAlgebraXVal(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                <span>x = 1 (Too Light)</span>
                <span className="font-bold text-emerald-600">x = 5 (Balanced)</span>
                <span>x = 9 (Too Heavy)</span>
              </div>
            </div>
          </div>

          {/* Golden Rule Solving Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 text-xs">
            <div className={`p-2.5 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <span className="font-bold text-indigo-500">Step 1: Subtract 5</span>
              <p className="text-[11px] text-slate-500 font-mono">2x + 5 - 5 = 15 - 5 ➔ 2x = 10</p>
            </div>
            <div className={`p-2.5 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <span className="font-bold text-emerald-500">Step 2: Divide by 2</span>
              <p className="text-[11px] text-slate-500 font-mono">2x / 2 = 10 / 2 ➔ x = 5  ✓</p>
            </div>
          </div>
        </div>
      );
    }

    // DIAGRAM TYPE 3: PHYSICS NEWTON'S LAWS VECTOR FORCE DIAGRAM
    if (currentStep.type === 'formula' || currentStep.title.toLowerCase().includes('force') || currentStep.title.toLowerCase().includes('newton')) {
      const acceleration = (interactiveForce / interactiveMass).toFixed(2);

      return (
        <div className="flex flex-col h-full justify-between p-4 sm:p-6 overflow-y-auto">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="px-3 py-1 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-bold uppercase tracking-wider border border-indigo-500/20">
                Vector Free-Body Force Simulator
              </span>
              <h4 className={`text-base sm:text-lg font-black mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                Newton's Second Law: F = m &times; a
              </h4>
            </div>
            <div className="px-3 py-1 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-600 dark:text-indigo-300 font-mono text-xs font-black">
              a = {acceleration} m/s²
            </div>
          </div>

          {/* SVG FREE-BODY VECTOR DIAGRAM */}
          <div className={`rounded-3xl border p-4 shadow-lg ${
            isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <svg viewBox="0 0 600 200" className="w-full h-48 select-none">
              {/* Floor Surface */}
              <line x1="50" y1="160" x2="550" y2="160" stroke={isDarkMode ? '#475569' : '#cbd5e1'} strokeWidth="4" />

              {/* Object Mass Block */}
              <g transform="translate(260, 90)">
                <rect x="0" y="0" width="80" height="70" rx="8" fill="#6366f1" stroke="#818cf8" strokeWidth="3" />
                <text x="40" y="38" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="black">
                  {interactiveMass} kg
                </text>
                <text x="40" y="54" textAnchor="middle" fill="#c7d2fe" fontSize="10">Mass (m)</text>

                {/* Normal Force Vector (Up) */}
                <line x1="40" y1="0" x2="40" y2="-45" stroke="#10b981" strokeWidth="3" markerEnd="url(#arrow)" />
                <text x="48" y="-30" fill="#10b981" fontSize="10" fontWeight="bold">F_normal</text>

                {/* Gravity Vector (Down) */}
                <line x1="40" y1="70" x2="40" y2="115" stroke="#f43f5e" strokeWidth="3" markerEnd="url(#arrow)" />
                <text x="48" y="105" fill="#f43f5e" fontSize="10" fontWeight="bold">F_gravity = mg</text>

                {/* Applied Force Vector (Right) */}
                <line x1="80" y1="35" x2={80 + Math.min(180, interactiveForce * 2.2)} y2="35" stroke="#3b82f6" strokeWidth="4" />
                <polygon
                  points={`${80 + Math.min(180, interactiveForce * 2.2)},30 ${80 + Math.min(180, interactiveForce * 2.2) + 10},35 ${80 + Math.min(180, interactiveForce * 2.2)},40`}
                  fill="#3b82f6"
                />
                <text x={95} y="25" fill="#3b82f6" fontSize="11" fontWeight="bold">
                  Applied Force F = {interactiveForce} N ➔
                </text>

                {/* Friction Force Vector (Left) */}
                <line x1="0" y1="35" x2="-40" y2="35" stroke="#f59e0b" strokeWidth="3" />
                <polygon points="-40,30 -50,35 -40,40" fill="#f59e0b" />
                <text x="-75" y="25" fill="#f59e0b" fontSize="10" fontWeight="bold">Friction</text>
              </g>
            </svg>

            {/* Interactive Force & Mass Controls */}
            <div className="grid grid-cols-2 gap-4 mt-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>Applied Force (F):</span>
                  <span className="text-indigo-600">{interactiveForce} N</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={interactiveForce}
                  onChange={e => setInteractiveForce(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>Object Mass (m):</span>
                  <span className="text-amber-600">{interactiveMass} kg</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="20"
                  value={interactiveMass}
                  onChange={e => setInteractiveMass(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>
          </div>
        </div>
      );
    }

    // DIAGRAM TYPE 4: PYTHON CODING ARCHITECTURE & RAM EXECUTION DIAGRAM
    if (currentStep.type === 'code_block') {
      return (
        <div className="flex flex-col h-full justify-between p-4 sm:p-6 overflow-y-auto">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="px-3 py-1 bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 rounded-full text-xs font-bold uppercase tracking-wider border border-cyan-500/20">
                Live Memory & Execution Architecture
              </span>
              <h4 className={`text-base sm:text-lg font-black mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {currentStep.title} &bull; Python RAM Heap
              </h4>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs text-cyan-600 dark:text-cyan-300 font-bold">
              <Code className="w-4 h-4" />
              <span>Python 3.12 Virtual Machine</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-2">
            {/* Left: Code Editor Window */}
            <div className={`p-4 rounded-2xl border font-mono text-xs overflow-x-auto ${
              isDarkMode ? 'bg-slate-950 border-slate-800 text-cyan-200' : 'bg-slate-900 text-cyan-300 border-slate-800'
            }`}>
              <div className="text-slate-500 text-[10px] pb-2 border-b border-slate-800 mb-2">
                # main.py - Executing Step by Step
              </div>
              <pre className="leading-relaxed">{data.code || `score = 100\nlearner = "Bhargavi"\nprint(f"Mastery: {score}%")`}</pre>
            </div>

            {/* Right: RAM Heap Memory Visualizer */}
            <div className={`p-4 rounded-2xl border flex flex-col justify-between ${
              isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                RAM Heap Memory Allocation:
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-800 border text-xs">
                  <span className="font-mono text-indigo-600 font-bold">Variable: score</span>
                  <span className="text-slate-400 font-mono">0x7FFE ➔</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-bold">100 (Integer)</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-800 border text-xs">
                  <span className="font-mono text-indigo-600 font-bold">Variable: learner</span>
                  <span className="text-slate-400 font-mono">0x7FFF ➔</span>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-600 font-bold">"Student" (String)</span>
                </div>
              </div>
              <div className="mt-3 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Notice how pointers cleanly map memory addresses to real values!</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // DIAGRAM TYPE 5: UNIVERSAL SYSTEM DYNAMICS ARCHITECTURE (When inputs/processor/outputs are defined)
    if (data && data.inputs && data.processor && data.outputs) {
      const inputsList = Array.isArray(data.inputs) ? data.inputs : [String(data.inputs)];
      const outputsList = Array.isArray(data.outputs) ? data.outputs : [String(data.outputs)];

      return (
        <div className="flex flex-col h-full justify-between p-4 sm:p-6 overflow-y-auto">
          <div className="text-center mb-3">
            <span className="px-3 py-1 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-bold uppercase tracking-wider border border-indigo-500/20">
              System Dynamics &amp; Processing Flow
            </span>
            <h4 className={`text-base sm:text-lg font-black mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              {currentStep.title}
            </h4>
          </div>

          {/* 3-Column Universal System Architecture Pipeline */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 my-auto items-stretch">
            {/* 1. Inputs Column */}
            <div className={`p-4 rounded-2xl border flex flex-col justify-between ${
              isDarkMode ? 'bg-slate-900/90 border-cyan-500/30 text-cyan-200' : 'bg-cyan-50/70 border-cyan-200 text-cyan-900 shadow-sm'
            }`}>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-300">
                  📥 System Inputs
                </span>
                <div className="mt-2.5 space-y-2">
                  {inputsList.map((inp: any, idx: number) => (
                    <div key={idx} className="p-2 rounded-xl bg-white/60 dark:bg-slate-950/60 border border-cyan-500/20 text-xs font-semibold">
                      &bull; {String(inp)}
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-[10px] text-cyan-600/80 dark:text-cyan-400/80 mt-2 font-mono">
                Initial Parameters &amp; Reactants
              </div>
            </div>

            {/* 2. Core Processor / Governing Law Column */}
            <div className={`p-4 rounded-2xl border flex flex-col justify-between relative ${
              isDarkMode ? 'bg-indigo-950/60 border-indigo-500/40 text-indigo-100' : 'bg-indigo-50/80 border-indigo-200 text-indigo-950 shadow-md'
            }`}>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-600 dark:text-indigo-300">
                  ⚡ Governing Transformation
                </span>
                <div className="mt-3 p-3 rounded-xl bg-white/70 dark:bg-slate-950/70 border border-indigo-500/30 text-xs font-bold leading-relaxed">
                  {data.processor}
                </div>
              </div>
              <div className="text-[10px] text-indigo-500 dark:text-indigo-300 font-mono mt-2 text-center">
                Deductive Rule Applied
              </div>
            </div>

            {/* 3. Outputs / Practical Real-World Results Column */}
            <div className={`p-4 rounded-2xl border flex flex-col justify-between ${
              isDarkMode ? 'bg-slate-900/90 border-emerald-500/30 text-emerald-200' : 'bg-emerald-50/70 border-emerald-200 text-emerald-900 shadow-sm'
            }`}>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
                  📤 Verified Outcomes
                </span>
                <div className="mt-2.5 space-y-2">
                  {outputsList.map((out: any, idx: number) => (
                    <div key={idx} className="p-2 rounded-xl bg-white/60 dark:bg-slate-950/60 border border-emerald-500/20 text-xs font-semibold">
                      ✓ {String(out)}
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 mt-2 font-mono">
                Real-World Solution &amp; Impact
              </div>
            </div>
          </div>

          <div className="text-center text-xs text-slate-500 mt-2">
            Use the pen or highlighter toolbar above to annotate or trace concepts directly on the board.
          </div>
        </div>
      );
    }

    // DIAGRAM TYPE 6: UNIVERSAL 4-STAGE CONCEPT ARCHITECTURE PIPELINE (For Uploaded Notes & Custom Topics)
    const step1 = data?.step1 || data?.point1 || `1. Foundational Core: Master key principles first`;
    const step2 = data?.step2 || data?.point2 || `2. Governing Mechanism: Trace how variables interact`;
    const step3 = data?.step3 || data?.point3 || `3. Real-World Application: Connect to practical scenarios`;
    const step4 = data?.step4 || data?.point4 || `4. Deductive Verification: Solve logic puzzles`;

    const steps = [
      { label: 'Foundational Core', text: step1, icon: '🏛️' },
      { label: 'Governing Mechanism', text: step2, icon: '⚙️' },
      { label: 'Real-World Impact', text: step3, icon: '🌍' },
      { label: 'Logical Verification', text: step4, icon: '🎯' }
    ];

    return (
      <div className="flex flex-col h-full justify-between p-4 sm:p-6 overflow-y-auto">
        <div className="text-center mb-3">
          <span className="px-3 py-1 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-bold uppercase tracking-wider border border-indigo-500/20">
            Document Concept Map &bull; Clean Architectural Pipeline
          </span>
          <h4 className={`text-base sm:text-lg font-black mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            {currentStep.title}
          </h4>
        </div>

        {/* 4 Clean Glassmorphic Concept Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 my-auto">
          {steps.map((st, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl border flex flex-col justify-between transition-all hover:scale-[1.01] ${
                isDarkMode
                  ? 'bg-slate-900/90 border-slate-800 text-slate-100 shadow-lg'
                  : 'bg-white border-slate-200 text-slate-800 shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg">{st.icon}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                    Step {idx + 1}
                  </span>
                </div>
                <h5 className="text-xs font-black mb-1.5">{st.label}</h5>
                <p className="text-xs leading-relaxed opacity-90">{st.text}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                <CheckCircle className="w-3 h-3 text-emerald-500" />
                <span>Verified Concept</span>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center text-xs text-slate-500 mt-2">
          Use the pen or highlighter toolbar above to annotate or trace concepts directly on the board.
        </div>
      </div>
    );
  };

  return (
    <div className={`relative flex flex-col h-full rounded-3xl border shadow-xl overflow-hidden backdrop-blur-xl transition-all duration-300 ${
      isDarkMode
        ? 'bg-slate-950/80 border-slate-800'
        : 'bg-white border-indigo-100 shadow-indigo-100/50'
    }`}>
      {/* Top Whiteboard Toolbar */}
      <div className={`flex items-center justify-between px-5 py-3 border-b transition-colors ${
        isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-slate-50/80 border-indigo-100'
      }`}>
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <PenTool className="w-4 h-4" />
          </div>
          <div>
            <h4 className={`text-xs font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              {UI_TRANSLATIONS[languageMode]?.whiteboardStudio || 'Interactive Whiteboard Studio'}
            </h4>
            <p className="text-[10px] text-slate-500 truncate max-w-[240px]">{topicTitle} &bull; {conceptTitle}</p>
          </div>
        </div>

        {/* Drawing Tools */}
        <div className={`flex items-center gap-1.5 p-1 rounded-2xl border ${
          isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <button
            onClick={() => setActiveTool('pen')}
            className={`p-1.5 rounded-xl transition-all ${
              activeTool === 'pen' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
            title="Pen (Doodle & Annotate)"
          >
            <PenTool className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setActiveTool('highlighter')}
            className={`p-1.5 rounded-xl transition-all ${
              activeTool === 'highlighter' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
            title="Highlighter"
          >
            <Sparkles className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setActiveTool('eraser')}
            className={`p-1.5 rounded-xl transition-all ${
              activeTool === 'eraser' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
            title="Eraser"
          >
            <Eraser className="w-3.5 h-3.5" />
          </button>

          {/* Color swatches */}
          <div className="flex items-center gap-1 pl-1.5 border-l border-slate-200 dark:border-slate-800">
            {['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#0f172a'].map(c => (
              <button
                key={c}
                onClick={() => {
                  setPenColor(c);
                  setActiveTool('pen');
                }}
                className={`w-3.5 h-3.5 rounded-full border transition-transform ${
                  penColor === c && activeTool === 'pen' ? 'scale-125 border-indigo-600' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          <button
            onClick={clearCanvas}
            className="p-1.5 rounded-xl text-slate-400 hover:text-rose-500 transition-colors ml-1"
            title="Clear Student Annotations"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {onOpenDiagramVision && (
            <button
              onClick={onOpenDiagramVision}
              className="p-1.5 rounded-xl bg-cyan-500/15 text-cyan-600 hover:bg-cyan-500/25 transition-all ml-1 flex items-center gap-1 text-[11px] font-bold"
              title="Snap Handwritten Diagram or Chalkboard Equation with Camera OCR"
            >
              <Camera className="w-3.5 h-3.5 text-cyan-500" />
              <span className="hidden sm:inline">Vision</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area: Scientific Diagram + Annotation Canvas Overlay */}
      <div className={`relative flex-1 min-h-[380px] overflow-auto transition-colors ${
        isDarkMode
          ? 'bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950'
          : 'bg-gradient-to-b from-slate-50 via-white to-slate-50'
      }`}>
        <div className="absolute inset-0 z-0">
          {renderVisualContent()}
        </div>

        {/* Drawing Overlay Canvas */}
        <canvas
          ref={canvasRef}
          width={700}
          height={480}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          className="absolute inset-0 z-10 w-full h-full cursor-crosshair pointer-events-auto"
        />
      </div>

      {/* Bottom Whiteboard Footer */}
      <div className={`px-5 py-2.5 border-t text-[11px] text-slate-500 flex items-center justify-between ${
        isDarkMode ? 'bg-slate-950/90 border-slate-800' : 'bg-slate-50/80 border-indigo-100'
      }`}>
        <span className="flex items-center gap-1">
          <Layers className="w-3.5 h-3.5 text-indigo-500" />
          Interactive Scientific Whiteboard &bull; Click diagram elements or draw directly to take notes
        </span>
        <button
          onClick={clearCanvas}
          className="hover:underline text-[10px]"
        >
          Clear Doodles
        </button>
      </div>
    </div>
  );
};
