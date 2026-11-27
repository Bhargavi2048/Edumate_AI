import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  RefreshCw,
  CheckCircle2,
  X,
  Sparkles,
  AlertCircle,
  FileText,
  Layers,
  ArrowRight,
  HelpCircle,
  FlipHorizontal
} from 'lucide-react';
import { LanguageMode } from '../types';
import { analyzeDiagramVision, DiagramVisionResult } from '../utils/gemini';

interface DiagramVisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLanguage: LanguageMode;
  isDarkMode?: boolean;
  onInjectWhiteboard?: (data: { title: string; inputs: string[]; processor: string; outputs: string[] }) => void;
  onAskDoubtAboutDiagram?: (explanation: string) => void;
  onGenerateLessonFromDiagram?: (topicTitle: string, initialExplanation: string) => void;
}

export const DiagramVisionModal: React.FC<DiagramVisionModalProps> = ({
  isOpen,
  onClose,
  currentLanguage,
  isDarkMode = false,
  onInjectWhiteboard,
  onAskDoubtAboutDiagram,
  onGenerateLessonFromDiagram
}) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [visionResult, setVisionResult] = useState<DiagramVisionResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Start Camera
  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    try {
      setErrorMsg(null);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      setStream(mediaStream);
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.warn('Camera access could not be established:', err);
      setCameraActive(false);
      setErrorMsg('Camera unavailable or permission denied. You can snap/upload a photo from your files below!');
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (isOpen) {
      startCamera('environment');
    } else {
      stopCamera();
      setCapturedImage(null);
      setVisionResult(null);
      setErrorMsg(null);
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  // Flip Camera
  const toggleFacingMode = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  // Snap photo from video feed
  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setCapturedImage(dataUrl);
    stopCamera();
    runVisionAnalysis(dataUrl);
  };

  // Handle uploaded image file
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setCapturedImage(result);
      stopCamera();
      runVisionAnalysis(result);
    };
    reader.readAsDataURL(file);
  };

  // Run Gemini Multimodal Vision analysis
  const runVisionAnalysis = async (imageDataUrl: string) => {
    setIsAnalyzing(true);
    setErrorMsg(null);
    setVisionResult(null);

    try {
      const result = await analyzeDiagramVision({
        imageBase64: imageDataUrl,
        language: currentLanguage
      });
      setVisionResult(result);
    } catch (err: any) {
      setErrorMsg(`Analysis error: ${err.message || 'Unable to parse diagram'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Retake photo
  const handleRetake = () => {
    setCapturedImage(null);
    setVisionResult(null);
    startCamera(facingMode);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className={`rounded-3xl border shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh] transition-all ${
        isDarkMode
          ? 'bg-slate-900 border-slate-800 text-white'
          : 'bg-white border-indigo-100 text-slate-900 shadow-indigo-100/50'
      }`}>
        {/* Modal Header */}
        <div className={`flex items-center justify-between px-6 py-4 border-b ${
          isDarkMode ? 'border-slate-800 bg-slate-950/80' : 'border-indigo-100 bg-slate-50/80'
        }`}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-500">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base">Multimodal Diagram Vision &amp; OCR</h3>
              <p className="text-xs text-slate-500">Snap handwritten diagrams or equations for instant AI parsing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Viewfinder or Captured Preview */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 aspect-video flex items-center justify-center shadow-inner">
            {capturedImage ? (
              <img
                src={capturedImage}
                alt="Captured Diagram"
                className="w-full h-full object-contain"
              />
            ) : cameraActive ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {/* Viewfinder Target Reticle */}
                <div className="absolute inset-8 border-2 border-dashed border-cyan-400/60 rounded-xl pointer-events-none flex flex-col justify-between p-2">
                  <div className="flex justify-between text-[10px] text-cyan-300 font-mono font-bold bg-slate-950/60 px-2 py-0.5 rounded self-start">
                    ALIGN HANDWRITTEN DIAGRAM OR EQUATION HERE
                  </div>
                  <div className="w-4 h-4 border-b-2 border-l-2 border-cyan-400 self-start" />
                </div>
              </>
            ) : (
              <div className="p-6 text-center text-slate-400 space-y-3">
                <Camera className="w-12 h-12 mx-auto text-slate-600" />
                <p className="text-xs">Camera is currently paused or unavailable.</p>
                <button
                  onClick={() => startCamera('environment')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all"
                >
                  Start Device Camera
                </button>
              </div>
            )}

            {/* In-viewfinder camera switch */}
            {cameraActive && !capturedImage && (
              <button
                onClick={toggleFacingMode}
                className="absolute top-3 right-3 p-2 bg-slate-900/80 hover:bg-slate-900 text-white rounded-xl text-xs border border-white/20 transition-all shadow-md"
                title="Flip Camera (Front / Back)"
              >
                <FlipHorizontal className="w-4 h-4" />
              </button>
            )}

            {/* Analysis Loading Overlay */}
            {isAnalyzing && (
              <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center z-10">
                <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mb-3" />
                <h4 className="font-extrabold text-sm text-white">Analyzing Handwritten Vision...</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  Gemini Vision OCR is transcribing formulas, labeling diagram vectors, and extracting pedagogical insights...
                </p>
              </div>
            )}
          </div>

          {/* Action Buttons: Snap, Retake, File Upload */}
          <div className="flex items-center justify-between gap-3">
            {!capturedImage ? (
              <>
                <button
                  onClick={capturePhoto}
                  disabled={!cameraActive}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-cyan-600 via-indigo-600 to-cyan-500 hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-2xl text-xs font-bold shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  <span>Snap Photo of Diagram</span>
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className={`py-3 px-4 rounded-2xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isDarkMode
                      ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                      : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                  }`}
                >
                  <Upload className="w-4 h-4 text-cyan-500" />
                  <span className="hidden sm:inline">Upload Image</span>
                </button>
              </>
            ) : (
              <button
                onClick={handleRetake}
                className={`py-2.5 px-4 rounded-2xl border text-xs font-bold transition-all flex items-center gap-2 ${
                  isDarkMode
                    ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                }`}
              >
                <RefreshCw className="w-4 h-4 text-amber-500" />
                <span>Retake / Snap Another</span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>

          {/* Error Message if any */}
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Vision OCR Results Card */}
          {visionResult && (
            <div className={`p-5 rounded-2xl border transition-all space-y-4 ${
              isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-indigo-100 shadow-sm'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <h4 className="font-extrabold text-sm">{visionResult.title}</h4>
                </div>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
                  Multimodal OCR Verified
                </span>
              </div>

              {/* Transcribed Handwritten Text & Formulas */}
              <div>
                <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5 mb-1.5">
                  <FileText className="w-3.5 h-3.5 text-indigo-500" />
                  Transcribed Formulas &amp; Equations:
                </span>
                <div className="p-3 rounded-xl bg-slate-900 text-cyan-300 font-mono text-xs overflow-x-auto border border-slate-800">
                  {visionResult.transcription}
                </div>
              </div>

              {/* Key Formulas Badges */}
              {visionResult.keyFormulas && visionResult.keyFormulas.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {visionResult.keyFormulas.map((f, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-mono text-[11px] font-bold border border-indigo-500/20">
                      {f}
                    </span>
                  ))}
                </div>
              )}

              {/* Socratic Concept Explanation */}
              <div>
                <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5 mb-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Ms. Emily's Socratic Conceptual Breakdown:
                </span>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {visionResult.explanation}
                </p>
              </div>

              {/* Action Buttons: Whiteboard Inject, Doubt, Lesson Pathway */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
                {visionResult.whiteboardData && onInjectWhiteboard && (
                  <button
                    onClick={() => {
                      onInjectWhiteboard(visionResult.whiteboardData!);
                      onClose();
                    }}
                    className="flex-1 min-w-[140px] py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Load into Whiteboard</span>
                  </button>
                )}

                {onAskDoubtAboutDiagram && (
                  <button
                    onClick={() => {
                      onAskDoubtAboutDiagram(visionResult.explanation);
                      onClose();
                    }}
                    className={`flex-1 min-w-[140px] py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                      isDarkMode
                        ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                        : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700 shadow-sm'
                    }`}
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-cyan-500" />
                    <span>Ask Doubt on Diagram</span>
                  </button>
                )}

                {onGenerateLessonFromDiagram && (
                  <button
                    onClick={() => {
                      onGenerateLessonFromDiagram(visionResult.suggestedTopic || visionResult.title, visionResult.explanation);
                      onClose();
                    }}
                    className="flex-1 min-w-[160px] py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                    <span>Generate 5-Unit Lesson</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
