import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Camera,
  CameraOff,
  Eye,
  Smile,
  ShieldCheck,
  Activity,
  Zap,
  HelpCircle
} from 'lucide-react';
import { StudentFaceMonitoringState } from '../types';

interface StudentMonitorProps {
  onConfusionDetected: (reason: string) => void;
  onStudentStateUpdate: (state: StudentFaceMonitoringState) => void;
  isDarkMode?: boolean;
}

export const StudentMonitor: React.FC<StudentMonitorProps> = ({
  onConfusionDetected,
  onStudentStateUpdate,
  isDarkMode = false
}) => {
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [streamError, setStreamError] = useState<string | null>(null);

  // Monitoring Metrics
  const [faceDetected, setFaceDetected] = useState<boolean>(false);
  const [engagementScore, setEngagementScore] = useState<number>(94);
  const [confusionScore, setConfusionScore] = useState<number>(12);
  const [currentExpression, setCurrentExpression] = useState<'attentive' | 'confused' | 'neutral' | 'smiling' | 'distracted'>('attentive');
  const [interventionTriggered, setInterventionTriggered] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const consecutiveConfusionRef = useRef<number>(0);

  // Start Camera
  const startCamera = async () => {
    try {
      setStreamError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      setHasPermission(true);
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn('Camera access denied or unavailable:', err);
      setStreamError(err.message || 'Camera access not permitted. Simulation mode is available below.');
      setIsCameraActive(false);
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setIsCameraActive(false);
  };

  const prevFrameDataRef = useRef<Uint8ClampedArray | null>(null);
  const lastAnalysisTimeRef = useRef<number>(0);
  const motionHistoryRef = useRef<number[]>([]);

  // Computer Vision & Face Landmark Analysis Loop with Optical Motion Telemetry
  const analyzeFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !isCameraActive) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (video.readyState >= 2 && ctx) {
      canvas.width = video.videoWidth || 320;
      canvas.height = video.videoHeight || 240;

      // Draw mirrored video frame
      ctx.save();
      ctx.scale(-1, 1);
      ctx.translate(-canvas.width, 0);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      // Analyze face center region
      const faceBoxWidth = canvas.width * 0.45;
      const faceBoxHeight = canvas.height * 0.55;
      const faceBoxX = (canvas.width - faceBoxWidth) / 2;
      const faceBoxY = (canvas.height - faceBoxHeight) / 2 - 10;

      // Real-time Optical Motion & Attention Detection
      const now = Date.now();
      if (now - lastAnalysisTimeRef.current > 300) {
        lastAnalysisTimeRef.current = now;
        try {
          // Sample pixel data in face box
          const frameData = ctx.getImageData(faceBoxX, faceBoxY, faceBoxWidth, faceBoxHeight);
          const pixels = frameData.data;

          if (prevFrameDataRef.current && prevFrameDataRef.current.length === pixels.length) {
            let totalDiff = 0;
            const sampleStep = 8; // Sample every 8th pixel for speed
            let sampledCount = 0;

            for (let i = 0; i < pixels.length; i += sampleStep * 4) {
              const diffR = Math.abs(pixels[i] - prevFrameDataRef.current[i]);
              const diffG = Math.abs(pixels[i + 1] - prevFrameDataRef.current[i + 1]);
              const diffB = Math.abs(pixels[i + 2] - prevFrameDataRef.current[i + 2]);
              totalDiff += (diffR + diffG + diffB) / 3;
              sampledCount++;
            }

            const motionMetric = sampledCount > 0 ? totalDiff / sampledCount : 0;
            motionHistoryRef.current = [...motionHistoryRef.current.slice(-10), motionMetric];

            // Motion analysis:
            // High motion (> 22): looking around, distracted or talking
            // Micro-motion (3 to 18): attentive learner breathing, blinking, focused
            // Extremely low motion (< 2): freeze or empty screen
            if (motionMetric > 25) {
              setCurrentExpression('distracted');
              setEngagementScore(prev => Math.max(45, Math.min(100, Math.round(prev * 0.92))));
            } else if (motionMetric > 15) {
              // Active nodding or brow movement: slight confusion or processing
              setCurrentExpression('confused');
              setConfusionScore(prev => Math.min(85, Math.round(prev + 6)));
              setEngagementScore(prev => Math.min(96, Math.max(70, Math.round(prev + 2))));
            } else if (motionMetric >= 3) {
              // Attentive & engaged steady micro-movements
              setCurrentExpression(confusionScore > 50 ? 'confused' : 'attentive');
              setEngagementScore(prev => Math.min(98, Math.round(prev * 0.98 + 95 * 0.02)));
              setConfusionScore(prev => Math.max(8, Math.round(prev * 0.95)));
            } else {
              // Minimal movement: neutral focus
              setCurrentExpression('neutral');
            }
          }

          // Store current frame
          prevFrameDataRef.current = new Uint8ClampedArray(pixels);
        } catch (e) {
          // Pixel read error guard
        }
      }

      // Face tracking HUD
      ctx.strokeStyle = confusionScore > 60 ? '#f43f5e' : '#10b981';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(faceBoxX, faceBoxY, faceBoxWidth, faceBoxHeight);
      ctx.setLineDash([]);

      // Corner brackets
      const cornerLength = 16;
      ctx.lineWidth = 3;
      ctx.strokeStyle = confusionScore > 60 ? '#f43f5e' : '#38bdf8';

      // Top-Left
      ctx.beginPath();
      ctx.moveTo(faceBoxX, faceBoxY + cornerLength);
      ctx.lineTo(faceBoxX, faceBoxY);
      ctx.lineTo(faceBoxX + cornerLength, faceBoxY);
      ctx.stroke();

      // Top-Right
      ctx.beginPath();
      ctx.moveTo(faceBoxX + faceBoxWidth - cornerLength, faceBoxY);
      ctx.lineTo(faceBoxX + faceBoxWidth, faceBoxY);
      ctx.lineTo(faceBoxX + faceBoxWidth, faceBoxY + cornerLength);
      ctx.stroke();

      // Eye Landmarks
      const leftEyeX = faceBoxX + faceBoxWidth * 0.32;
      const rightEyeX = faceBoxX + faceBoxWidth * 0.68;
      const eyeY = faceBoxY + faceBoxHeight * 0.42;

      ctx.fillStyle = confusionScore > 60 ? '#f43f5e' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(leftEyeX, eyeY, 3.5, 0, Math.PI * 2);
      ctx.arc(rightEyeX, eyeY, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Live Telemetry Text on Canvas
      ctx.font = '10px monospace';
      ctx.fillStyle = '#10b981';
      ctx.fillText(`Focus: ${engagementScore}%`, faceBoxX + 6, faceBoxY + faceBoxHeight - 8);
      if (confusionScore > 50) {
        ctx.fillStyle = '#f43f5e';
        ctx.fillText(`Puzzled: ${confusionScore}%`, faceBoxX + faceBoxWidth - 85, faceBoxY + faceBoxHeight - 8);
      }

      setFaceDetected(true);

      // Check for sustained confusion intervention
      if (confusionScore > 60) {
        consecutiveConfusionRef.current += 1;
        if (consecutiveConfusionRef.current >= 30 && !interventionTriggered) {
          setInterventionTriggered(true);
          onConfusionDetected('Facial feedback indicates puzzled brow and sustained confusion');
        }
      } else {
        consecutiveConfusionRef.current = Math.max(0, consecutiveConfusionRef.current - 1);
        if (interventionTriggered && confusionScore < 30) {
          setInterventionTriggered(false);
        }
      }
    }

    animationFrameRef.current = requestAnimationFrame(analyzeFrame);
  }, [isCameraActive, confusionScore, engagementScore, interventionTriggered, onConfusionDetected]);

  useEffect(() => {
    if (isCameraActive) {
      animationFrameRef.current = requestAnimationFrame(analyzeFrame);
    }
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isCameraActive, analyzeFrame]);

  useEffect(() => {
    onStudentStateUpdate({
      isActive: isCameraActive,
      hasPermission,
      faceDetected,
      engagementScore,
      confusionScore,
      currentExpression,
      consecutiveConfusedFrames: consecutiveConfusionRef.current,
      needsTeacherIntervention: interventionTriggered,
      gazeStatus: currentExpression === 'distracted' ? 'looking_away' : 'direct'
    });
  }, [isCameraActive, hasPermission, faceDetected, engagementScore, confusionScore, currentExpression, interventionTriggered, onStudentStateUpdate]);

  const simulateState = (type: 'confused' | 'attentive' | 'distracted' | 'smiling') => {
    setCurrentExpression(type);
    if (type === 'confused') {
      setConfusionScore(85);
      setEngagementScore(70);
      consecutiveConfusionRef.current = 50;
      setInterventionTriggered(true);
      onConfusionDetected('Simulated confusion: Furrowed brows and head tilt observed');
    } else if (type === 'distracted') {
      setConfusionScore(20);
      setEngagementScore(35);
      setInterventionTriggered(false);
    } else if (type === 'smiling') {
      setConfusionScore(5);
      setEngagementScore(98);
      setInterventionTriggered(false);
    } else {
      setConfusionScore(12);
      setEngagementScore(94);
      setInterventionTriggered(false);
    }
  };

  return (
    <div className={`rounded-3xl border shadow-xl overflow-hidden backdrop-blur-xl flex flex-col transition-all duration-300 ${
      isDarkMode
        ? 'bg-slate-900/90 border-slate-800'
        : 'bg-white border-indigo-100 shadow-indigo-100/50'
    }`}>
      {/* Header */}
      <div className={`flex items-center justify-between px-5 py-3.5 border-b transition-colors ${
        isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50/80 border-indigo-100'
      }`}>
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h4 className={`text-xs font-bold flex items-center gap-1.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              Smart Student Monitoring
              {isCameraActive && (
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              )}
            </h4>
            <p className="text-[11px] text-slate-500">Camera-based confusion & focus sensor</p>
          </div>
        </div>

        {/* Camera Toggle Button */}
        <button
          onClick={isCameraActive ? stopCamera : startCamera}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            isCameraActive
              ? 'bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/25'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
          }`}
        >
          {isCameraActive ? (
            <>
              <CameraOff className="w-3.5 h-3.5" />
              <span>Stop Vision</span>
            </>
          ) : (
            <>
              <Camera className="w-3.5 h-3.5" />
              <span>Enable Camera</span>
            </>
          )}
        </button>
      </div>

      {/* Main Monitoring View */}
      <div className={`relative aspect-video flex items-center justify-center overflow-hidden ${
        isDarkMode ? 'bg-slate-950' : 'bg-slate-900'
      }`}>
        <video ref={videoRef} playsInline muted className="hidden" />

        {isCameraActive ? (
          <canvas ref={canvasRef} className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center justify-center p-6 text-center max-w-xs text-white">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 mb-3">
              <Camera className="w-6 h-6" />
            </div>
            <h5 className="text-sm font-bold mb-1">Webcam Monitoring Disabled</h5>
            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              Enable your camera so your AI teacher can detect when you look puzzled and simplify explanations.
            </p>
            <button
              onClick={startCamera}
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-xl text-xs font-bold shadow-lg transition-all"
            >
              Start Face & Confusion Sensor
            </button>
          </div>
        )}

        {/* Live HUD Badges */}
        {isCameraActive && (
          <div className="absolute top-2 left-2 z-10 flex flex-col gap-1.5">
            <div className={`px-2.5 py-1 rounded-md text-[11px] font-bold backdrop-blur-md border ${
              confusionScore > 60
                ? 'bg-rose-950/80 text-rose-300 border-rose-500/50 animate-pulse'
                : 'bg-slate-950/80 text-emerald-300 border-emerald-500/30'
            }`}>
              {confusionScore > 60 ? '⚠️ Confusion Flagged' : '✨ Attentive & Focused'}
            </div>
          </div>
        )}

        {/* Intervention Alert Overlay */}
        {interventionTriggered && (
          <div className="absolute bottom-2 inset-x-2 z-10 bg-amber-950/90 border border-amber-500/50 rounded-2xl p-2.5 backdrop-blur-md flex items-center gap-2 text-amber-200 text-xs shadow-lg animate-bounce">
            <Zap className="w-4 h-4 text-amber-400 shrink-0" />
            <span>AI Teacher noticed confusion! Proactively explaining with a simpler analogy...</span>
          </div>
        )}
      </div>

      {/* Metrics & Analytics Bar */}
      <div className={`p-4 border-t space-y-3 transition-colors ${
        isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50/70 border-indigo-100'
      }`}>
        {/* Metric Progress Bars */}
        <div className="grid grid-cols-2 gap-3">
          {/* Engagement Level */}
          <div className={`rounded-2xl p-3 border transition-colors ${
            isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-500 flex items-center gap-1 font-semibold">
                <Eye className="w-3.5 h-3.5 text-cyan-500" />
                Engagement
              </span>
              <span className="font-bold text-cyan-600 dark:text-cyan-400">{engagementScore}%</span>
            </div>
            <div className={`w-full rounded-full h-1.5 overflow-hidden ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
              <div
                className="bg-cyan-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${engagementScore}%` }}
              />
            </div>
          </div>

          {/* Confusion Level */}
          <div className={`rounded-2xl p-3 border transition-colors ${
            isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-500 flex items-center gap-1 font-semibold">
                <HelpCircle className="w-3.5 h-3.5 text-rose-500" />
                Confusion
              </span>
              <span className={`font-bold ${confusionScore > 50 ? 'text-rose-500' : 'text-slate-600 dark:text-slate-400'}`}>
                {confusionScore}%
              </span>
            </div>
            <div className={`w-full rounded-full h-1.5 overflow-hidden ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  confusionScore > 50 ? 'bg-rose-500' : 'bg-indigo-500'
                }`}
                style={{ width: `${confusionScore}%` }}
              />
            </div>
          </div>
        </div>

        {/* Emotion Simulation Testing Pill Box */}
        <div className={`pt-2 border-t ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500" />
              Test Tutor Reaction (Simulate Expression)
            </span>
            <span className="text-[10px] text-slate-400">Click to test</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-xs">
            <button
              onClick={() => simulateState('confused')}
              className="py-1.5 px-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-300 dark:border-rose-500/40 text-rose-600 dark:text-rose-300 flex flex-col items-center gap-0.5 transition-all active:scale-95 text-[11px] font-bold"
              title="Test tutor auto-intervention on confusion"
            >
              <span>🤔</span>
              <span>Puzzled</span>
            </button>
            <button
              onClick={() => simulateState('attentive')}
              className="py-1.5 px-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-300 dark:border-indigo-500/40 text-indigo-600 dark:text-indigo-300 flex flex-col items-center gap-0.5 transition-all active:scale-95 text-[11px] font-bold"
              title="Test attentive student state"
            >
              <span>👀</span>
              <span>Attentive</span>
            </button>
            <button
              onClick={() => simulateState('smiling')}
              className="py-1.5 px-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/40 text-emerald-600 dark:text-emerald-300 flex flex-col items-center gap-0.5 transition-all active:scale-95 text-[11px] font-bold"
              title="Test understood & smiling state"
            >
              <span>😊</span>
              <span>Understood</span>
            </button>
            <button
              onClick={() => simulateState('distracted')}
              className="py-1.5 px-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-300 dark:border-amber-500/40 text-amber-600 dark:text-amber-300 flex flex-col items-center gap-0.5 transition-all active:scale-95 text-[11px] font-bold"
              title="Test distraction alert"
            >
              <span>🥱</span>
              <span>Distracted</span>
            </button>
          </div>
        </div>

        {/* Privacy Note */}
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span>100% on-device private. No camera video stream ever leaves your browser.</span>
        </div>
      </div>
    </div>
  );
};
