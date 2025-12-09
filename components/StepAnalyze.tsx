import React, { useEffect, useState } from "react";
import { Loader2, ScanEye, CheckCircle2 } from "lucide-react";
import { VideoFile, TextOverlay } from "../types";
import { extractTextFromVideo } from "../services/ocrService";

interface StepAnalyzeProps {
  competitorVideo: VideoFile;
  onAnalysisComplete: (overlays: TextOverlay[]) => void;
}

const StepAnalyze: React.FC<StepAnalyzeProps> = ({
  competitorVideo,
  onAnalysisComplete,
}) => {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Initializing extraction engine...");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const runAnalysis = async () => {
      try {
        setStatus("Scanning video frames for text patterns...");
        const result = await extractTextFromVideo(
          competitorVideo.url,
          (p) => {
            if (mounted) setProgress(p);
          }
        );
        
        if (mounted) {
            setStatus("Structuring data...");
            // Artificial delay for UX
            setTimeout(() => {
                onAnalysisComplete(result);
            }, 500);
        }
      } catch (err) {
        if (mounted) {
            setError("Failed to extract text. Please ensure the video format is supported.");
            console.error(err);
        }
      }
    };

    runAnalysis();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[50vh] space-y-8 animate-fade-in">
      {error ? (
        <div className="text-red-400 bg-red-900/20 p-6 rounded-xl border border-red-900 text-center">
            <h3 className="font-bold text-lg mb-2">Analysis Failed</h3>
            <p>{error}</p>
        </div>
      ) : (
        <>
        <div className="relative w-48 h-48 flex items-center justify-center">
            {/* Spinning Rings */}
            <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
            <div 
                className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"
                style={{ animationDuration: '3s' }}
            ></div>
            <div 
                className="absolute inset-4 border-4 border-violet-500/50 rounded-full border-b-transparent animate-spin"
                style={{ animationDirection: 'reverse', animationDuration: '2s' }}
            ></div>
            
            <div className="relative z-10 flex flex-col items-center">
                {progress < 100 ? (
                    <ScanEye className="w-12 h-12 text-indigo-400 mb-2 animate-pulse" />
                ) : (
                    <CheckCircle2 className="w-12 h-12 text-emerald-400 mb-2" />
                )}
                <span className="text-3xl font-mono font-bold text-white">{progress}%</span>
            </div>
        </div>

        <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-white">Analying Viral Structure</h2>
            <p className="text-indigo-300 font-mono text-sm">{status}</p>
        </div>
        
        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div 
                className="bg-gradient-to-r from-indigo-500 to-violet-500 h-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
            ></div>
        </div>
        </>
      )}
    </div>
  );
};

export default StepAnalyze;
