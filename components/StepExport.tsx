import React, { useState, useEffect } from "react";
import { Download, Play, CheckCircle, Package } from "lucide-react";
import { Variation, VideoFile, TextOverlay } from "../types";

interface StepExportProps {
  variations: Variation[];
  userVideo: VideoFile;
  overlays: TextOverlay[];
}

const StepExport: React.FC<StepExportProps> = ({
  variations,
  userVideo,
  overlays,
}) => {
  const [rendering, setRendering] = useState(true);
  const [progress, setProgress] = useState(0);
  const [activePreview, setActivePreview] = useState<Variation | null>(variations[0]);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    // Simulate rendering process
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setRendering(false);
          return 100;
        }
        return prev + 1; // slow progress
      });
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const videoRef = React.useRef<HTMLVideoElement>(null);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
        setCurrentTime(videoRef.current.currentTime);
    }
  };

  const getVisibleText = (variation: Variation) => {
     const activeOverlay = overlays.find(
         o => currentTime >= o.startTime && currentTime <= o.endTime
     );
     if (!activeOverlay) return null;
     
     const text = variation.content[activeOverlay.id] || activeOverlay.text;
     
     return {
         ...activeOverlay,
         text
     };
  };

  const currentText = activePreview ? getVisibleText(activePreview) : null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in h-[calc(100vh-140px)] flex flex-col">
      {rendering ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-8">
            <div className="w-full max-w-md">
                <div className="flex justify-between mb-2 text-sm font-bold text-slate-400">
                    <span>Rendering {variations.length} videos...</span>
                    <span>{progress}%</span>
                </div>
                <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500" 
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
            </div>
            <div className="grid grid-cols-3 gap-4 opacity-50">
                {[1,2,3].map(i => (
                    <div key={i} className="w-32 h-20 bg-slate-800 rounded animate-pulse"></div>
                ))}
            </div>
        </div>
      ) : (
        <div className="flex-1 grid lg:grid-cols-3 gap-8 overflow-hidden">
            {/* Left: Final Preview */}
            <div className="lg:col-span-2 flex flex-col gap-4">
                <div className="relative bg-black rounded-xl overflow-hidden shadow-2xl aspect-video">
                    <video
                        ref={videoRef}
                        src={userVideo.url}
                        className="w-full h-full object-contain"
                        loop
                        autoPlay
                        muted
                        onTimeUpdate={handleTimeUpdate}
                    />
                    {currentText && (
                        <div
                            className="absolute transform -translate-x-1/2 -translate-y-1/2 px-6 py-3 rounded-xl backdrop-blur-md bg-black/50 text-white font-bold text-center border-2 border-transparent shadow-[0_0_15px_rgba(0,0,0,0.5)]"
                            style={{
                                left: `${currentText.x}%`,
                                top: `${currentText.y}%`,
                                fontSize: 'clamp(20px, 3vw, 40px)',
                                textShadow: '2px 2px 4px black',
                                fontFamily: 'Inter, sans-serif' // Simulate specific font choice
                            }}
                        >
                            {currentText.text}
                        </div>
                    )}
                    <div className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded shadow">
                        PREVIEW: {activePreview?.title}
                    </div>
                </div>
                
                <div className="bg-emerald-900/20 border border-emerald-900 p-6 rounded-xl flex items-center justify-between">
                    <div>
                        <h3 className="text-emerald-400 font-bold text-xl flex items-center gap-2">
                            <CheckCircle className="w-6 h-6" />
                            Rendering Complete
                        </h3>
                        <p className="text-emerald-200/60 text-sm">All {variations.length} variations are ready.</p>
                    </div>
                    <button className="flex items-center gap-2 bg-white text-emerald-900 px-6 py-3 rounded-lg font-bold hover:bg-emerald-50 transition-colors shadow-lg shadow-white/10">
                        <Download className="w-5 h-5" />
                        Download ZIP
                    </button>
                </div>
            </div>

            {/* Right: Output List */}
            <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-800 flex items-center gap-2">
                    <Package className="w-5 h-5 text-indigo-400" />
                    <h3 className="font-bold text-white">Generated Files</h3>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {variations.map((v) => (
                        <div 
                            key={v.id}
                            onClick={() => setActivePreview(v)}
                            className={`
                                p-3 rounded-lg flex items-center gap-3 cursor-pointer transition-all
                                ${activePreview?.id === v.id 
                                    ? 'bg-slate-800 border border-indigo-500/50' 
                                    : 'hover:bg-slate-800 border border-transparent'}
                            `}
                        >
                            <div className="w-16 h-9 bg-black rounded overflow-hidden relative flex-shrink-0">
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Play className="w-4 h-4 text-white/50" />
                                </div>
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-bold text-white truncate">{v.title}</p>
                                <p className="text-xs text-slate-500">{v.angle}</p>
                            </div>
                            <button className="ml-auto text-slate-500 hover:text-white">
                                <Download className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default StepExport;
