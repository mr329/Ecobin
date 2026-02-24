/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RotateCcw, 
  Image as ImageIcon, 
  X, 
  Info, 
  CheckCircle2, 
  AlertCircle, 
  Zap,
  ArrowRight,
  Trash2,
  Loader2,
  Lightbulb
} from 'lucide-react';
import { BIN_RULES, RECYCLING_FACTS, MINI_QUIZ } from './constants';
import { analyzeWasteImage, ScanResult } from './services/geminiService';

// --- Types ---
type AppState = 'onboarding' | 'camera' | 'analyzing' | 'result';

// --- Sub-Components (Moved outside to prevent re-mounting flashes) ---

const Onboarding = ({ onStart, onShowGuide }: { onStart: () => void, onShowGuide: () => void, key?: string }) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }} 
    animate={{ opacity: 1, y: 0 }} 
    exit={{ opacity: 0, scale: 0.95 }}
    className="flex flex-col items-center justify-center p-8 text-center h-full"
  >
    <div className="w-20 h-20 bg-emerald-500 rounded-[2rem] flex items-center justify-center mb-8 shadow-2xl shadow-emerald-500/20">
      <Trash2 className="text-white w-10 h-10" />
    </div>
    <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">EcoScan</h1>
    <p className="text-slate-400 text-base mb-12 max-w-xs leading-relaxed">
      Intelligent waste sorting. Point your camera to identify the correct bin instantly.
    </p>
    
    <div className="space-y-3 w-full max-w-xs">
      <button 
        onClick={onStart}
        className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
      >
        Start Scanning <ArrowRight size={18} />
      </button>
      <button 
        onClick={onShowGuide}
        className="w-full bg-slate-900/50 text-slate-300 font-semibold py-4 rounded-2xl border border-slate-800 transition-all active:scale-95"
      >
        Sorting Guide
      </button>
    </div>
  </motion.div>
);

const CameraView = ({ 
  videoRef, 
  onCapture, 
  onUpload, 
  onToggleCamera, 
  onClose, 
  onShowGuide 
}: { 
  videoRef: React.RefObject<HTMLVideoElement | null>,
  onCapture: () => void,
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void,
  onToggleCamera: () => void,
  onClose: () => void,
  onShowGuide: () => void,
  key?: string
}) => (
  <motion.div 
    initial={{ opacity: 0 }} 
    animate={{ opacity: 1 }} 
    exit={{ opacity: 0 }}
    className="absolute inset-0 bg-black flex flex-col"
  >
    <video 
      ref={videoRef} 
      autoPlay 
      playsInline 
      className="flex-1 object-cover"
    />
    
    <div className="absolute inset-0 flex flex-col justify-between p-6 pointer-events-none">
      <div className="flex justify-between items-start pointer-events-auto">
        <button onClick={onClose} className="p-3 bg-black/40 backdrop-blur-md rounded-full text-white border border-white/10 active:scale-90 transition-transform">
          <X size={20} />
        </button>
        <button onClick={onShowGuide} className="p-3 bg-black/40 backdrop-blur-md rounded-full text-white border border-white/10 active:scale-90 transition-transform">
          <Info size={20} />
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div className="w-64 h-64 border border-white/20 rounded-[3rem] relative overflow-hidden">
          <motion.div 
            animate={{ top: ['-10%', '110%'] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-0 right-0 h-1 bg-emerald-500/50 blur-sm"
          />
        </div>
      </div>

      <div className="flex flex-col items-center gap-6 pointer-events-auto pb-8">
        <div className="flex items-center gap-8">
          <label className="p-4 bg-slate-900/80 backdrop-blur-md rounded-full text-white border border-slate-700 cursor-pointer active:scale-90 transition-transform">
            <ImageIcon size={22} />
            <input type="file" accept="image/*" className="hidden" onChange={onUpload} />
          </label>
          
          <button 
            onClick={onCapture}
            className="w-20 h-20 bg-white rounded-full flex items-center justify-center p-1 active:scale-90 transition-transform shadow-2xl"
          >
            <div className="w-full h-full border-[3px] border-black rounded-full" />
          </button>
          
          <button 
            onClick={onToggleCamera}
            className="p-4 bg-slate-900/80 backdrop-blur-md rounded-full text-white border border-slate-700 active:scale-90 transition-transform"
          >
            <RotateCcw size={22} />
          </button>
        </div>
      </div>
    </div>
  </motion.div>
);

const AnalyzingOverlay = ({ 
  image, 
  factIndex, 
  quizIndex, 
  quizAnswered, 
  onAnswer 
}: { 
  image: string | null, 
  factIndex: number,
  quizIndex: number,
  quizAnswered: number | null,
  onAnswer: (index: number) => void,
  key?: string 
}) => (
  <motion.div 
    initial={{ opacity: 0 }} 
    animate={{ opacity: 1 }} 
    exit={{ opacity: 0 }}
    className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center z-50 p-8"
  >
    {image && (
      <div className="absolute inset-0 opacity-5 blur-3xl scale-110">
        <img src={image} className="w-full h-full object-cover" alt="" />
      </div>
    )}
    
    <div className="relative w-full max-w-xs flex flex-col items-center">
      {/* Loading Indicator */}
      <div className="mb-12 relative">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-2 border-emerald-500/20 border-t-emerald-500 rounded-full"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="text-emerald-500 w-5 h-5 animate-spin" />
        </div>
      </div>

      <h2 className="text-xl font-bold text-white mb-8 tracking-tight">Processing Image...</h2>

      {/* Rotating Fact */}
      <div className="w-full mb-10 h-24">
        <AnimatePresence mode="wait">
          <motion.div 
            key={factIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-center"
          >
            <div className="flex items-center gap-2 text-emerald-500 mb-2 justify-center">
              <Lightbulb size={14} />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Eco Fact</span>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed font-medium">
              {RECYCLING_FACTS[factIndex]}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Mini Quiz */}
      <div className="w-full bg-slate-900/40 backdrop-blur-md border border-slate-800/50 p-6 rounded-[2rem]">
        <p className="text-white text-sm font-semibold mb-4 text-center leading-snug">
          {MINI_QUIZ[quizIndex].question}
        </p>
        <div className="grid grid-cols-2 gap-3">
          {MINI_QUIZ[quizIndex].options.map((opt, i) => (
            <button
              key={i}
              disabled={quizAnswered !== null}
              onClick={() => onAnswer(i)}
              className={`py-3 rounded-xl font-bold text-xs transition-all ${
                quizAnswered === i 
                  ? i === MINI_QUIZ[quizIndex].answer ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                  : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        <AnimatePresence>
          {quizAnswered !== null && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="overflow-hidden"
            >
              <p className="text-[11px] text-slate-500 mt-4 leading-relaxed text-center italic">
                {MINI_QUIZ[quizIndex].explanation}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  </motion.div>
);

const ResultSheet = ({ 
  result, 
  time, 
  onClose 
}: { 
  result: ScanResult | null, 
  time: number, 
  onClose: () => void,
  key?: string
}) => {
  if (!result) return null;
  const bin = BIN_RULES[result.bin];
  const isFast = time < 5;

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="absolute inset-0 z-[60] flex flex-col justify-end"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        className="relative bg-slate-950 rounded-t-[2.5rem] p-8 pb-10 shadow-2xl border-t border-white/10 max-h-[90vh] overflow-y-auto"
      >
        <div className="w-12 h-1 bg-slate-800 rounded-full mx-auto mb-8" />
        
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Detected Object</h3>
            <h2 className="text-3xl font-bold text-white capitalize">{result.item}</h2>
          </div>
          <div className="text-right">
            <div className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest mb-1">Confidence</div>
            <div className="text-xl font-mono text-white">{(result.confidence * 100).toFixed(0)}%</div>
          </div>
        </div>

        {isFast && (
          <div className="flex items-center gap-2 bg-amber-500/10 text-amber-500 px-3 py-1.5 rounded-full text-[10px] font-bold w-fit mb-6 border border-amber-500/20">
            <Zap size={12} fill="currentColor" /> FAST SCAN: {time}s
          </div>
        )}

        <div className={`rounded-3xl p-6 ${bin.color} ${bin.text} mb-6 shadow-lg`}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Correct Bin</span>
            <CheckCircle2 size={20} />
          </div>
          <h4 className="text-3xl font-black mb-1">{bin.name}</h4>
          <p className="text-sm font-medium opacity-80 mb-6">{bin.category}</p>
          
          <div className="bg-black/10 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <p className="text-xs font-semibold leading-relaxed">
              {result.tip}
            </p>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl mb-8">
          <h5 className="text-white text-xs font-bold mb-2 flex items-center gap-2">
            <Info size={14} className="text-slate-500" /> Reasoning
          </h5>
          <p className="text-slate-400 text-xs leading-relaxed">
            {result.reasoning}
          </p>
        </div>

        <button 
          onClick={onClose}
          className="w-full bg-white text-black font-bold py-4 rounded-2xl active:scale-95 transition-transform shadow-xl"
        >
          Scan Next
        </button>
      </motion.div>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [state, setState] = useState<AppState>('onboarding');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ScanResult | null>(null);
  const [analysisTime, setAnalysisTime] = useState(0);
  const [showGuide, setShowGuide] = useState(false);
  const [factIndex, setFactIndex] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState<number | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (state === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
  }, [state, facingMode]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
        setCapturedImage(dataUrl);
        handleAnalysis(dataUrl);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setCapturedImage(dataUrl);
        handleAnalysis(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalysis = async (image: string) => {
    setState('analyzing');
    setAnalysisTime(0);
    setQuizAnswered(null);
    setQuizIndex(Math.floor(Math.random() * MINI_QUIZ.length));
    setFactIndex(Math.floor(Math.random() * RECYCLING_FACTS.length));
    
    timerRef.current = setInterval(() => {
      setAnalysisTime(prev => prev + 1);
    }, 1000);

    const factInterval = setInterval(() => {
      setFactIndex(prev => (prev + 1) % RECYCLING_FACTS.length);
    }, 4000);

    try {
      const result = await analyzeWasteImage(image);
      setAnalysisResult(result);
      setState('result');
    } catch (err) {
      console.error(err);
      setState('camera');
    } finally {
      if (timerRef.current) clearInterval(timerRef.current);
      clearInterval(factInterval);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950 font-sans selection:bg-emerald-500/30 overflow-hidden">
      <AnimatePresence mode="wait">
        {state === 'onboarding' && (
          <Onboarding 
            key="onboarding" 
            onStart={() => setState('camera')} 
            onShowGuide={() => setShowGuide(true)} 
          />
        )}
        {state === 'camera' && (
          <CameraView 
            key="camera" 
            videoRef={videoRef}
            onCapture={capturePhoto}
            onUpload={handleFileUpload}
            onToggleCamera={() => setFacingMode(p => p === 'user' ? 'environment' : 'user')}
            onClose={() => setState('onboarding')}
            onShowGuide={() => setShowGuide(true)}
          />
        )}
        {state === 'analyzing' && (
          <AnalyzingOverlay 
            key="analyzing" 
            image={capturedImage} 
            factIndex={factIndex}
            quizIndex={quizIndex}
            quizAnswered={quizAnswered}
            onAnswer={(i) => setQuizAnswered(i)}
          />
        )}
        {state === 'result' && (
          <ResultSheet 
            key="result" 
            result={analysisResult} 
            time={analysisTime} 
            onClose={() => setState('camera')} 
          />
        )}
      </AnimatePresence>

      <canvas ref={canvasRef} className="hidden" />

      {/* Sorting Guide Modal */}
      <AnimatePresence>
        {showGuide && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md p-6 flex items-center justify-center"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-slate-900 w-full max-w-sm rounded-[2.5rem] overflow-hidden flex flex-col max-h-[80vh] border border-slate-800 shadow-2xl"
            >
              <div className="p-6 flex justify-between items-center border-b border-slate-800">
                <h2 className="text-lg font-bold text-white">Sorting Rules</h2>
                <button onClick={() => setShowGuide(false)} className="text-slate-500 p-2"><X size={20} /></button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {Object.entries(BIN_RULES).map(([key, bin]) => (
                  <div key={key} className="space-y-3">
                    <div className={`flex items-center gap-3 ${bin.color} ${bin.text} p-3 rounded-2xl`}>
                      <div className="w-8 h-8 bg-black/10 rounded-lg flex items-center justify-center font-bold text-sm">
                        {key[0]}
                      </div>
                      <h3 className="font-bold text-sm">{bin.name}</h3>
                    </div>
                    <div className="px-1">
                      <p className="text-[10px] text-slate-400 leading-relaxed">
                        <span className="text-emerald-500 font-bold">YES:</span> {bin.items.join(', ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="p-6 bg-slate-950">
                <button 
                  onClick={() => setShowGuide(false)}
                  className="w-full bg-emerald-500 text-white font-bold py-3 rounded-xl text-sm"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
