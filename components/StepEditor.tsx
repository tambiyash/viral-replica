import React, { useRef, useState, useEffect } from "react";
import { Play, Pause, AlertCircle, Type, Flag, Anchor, ArrowRight } from "lucide-react";
import { TextOverlay, TextType, VideoFile } from "../types";

interface StepEditorProps {
  userVideo: VideoFile;
  overlays: TextOverlay[];
  setOverlays: React.Dispatch<React.SetStateAction<TextOverlay[]>>;
  onNext: () => void;
}

const StepEditor: React.FC<StepEditorProps> = ({
  userVideo,
  overlays,
  setOverlays,
  onNext,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const updateOverlayType = (id: string, type: TextType) => {
    setOverlays((prev) =>
      prev.map((o) => (o.id === id ? { ...o, type } : o))
    );
  };

  const updateOverlayText = (id: string, text: string) => {
    setOverlays((prev) =>
      prev.map((o) => (o.id === id ? { ...o, text } : o))
    );
  };

  // Auto-pause when an overlay appears for easier editing (optional, disabled for flow)
  
  const getVisibleOverlays = () => {
    return overlays.filter(
      (o) => currentTime >= o.startTime && currentTime <= o.endTime
    );
  };

  const visibleOverlays = getVisibleOverlays();

  // Validate that we have at least one Hook
  const hasHook = overlays.some(o => o.type === TextType.HOOK);
  // const hasCTA = overlays.some(o => o.type === TextType.CTA); // Not strictly required but good

  return (
    <div className="grid lg:grid-cols-3 gap-8 h-[calc(100vh-140px)] animate-fade-in">
      {/* Left Column: Video Preview */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        <div className="relative bg-black rounded-xl overflow-hidden shadow-2xl aspect-video group">
          <video
            ref={videoRef}
            src={userVideo.url}
            className="w-full h-full object-contain"
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => setIsPlaying(false)}
            onClick={togglePlay}
          />
          
          {/* Overlays Rendering */}
          {visibleOverlays.map((overlay) => (
            <div
              key={overlay.id}
              className={`
                absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all
                px-4 py-2 rounded-lg backdrop-blur-md max-w-[80%] text-center font-bold text-shadow-sm
                ${selectedOverlayId === overlay.id 
                    ? 'border-2 border-indigo-500 bg-black/60 z-50 scale-105' 
                    : 'border border-white/20 bg-black/40 hover:bg-black/60'}
              `}
              style={{
                left: `${overlay.x}%`,
                top: `${overlay.y}%`,
                color: 'white', 
                fontSize: 'clamp(16px, 2vw, 32px)'
              }}
              onClick={(e) => {
                  e.stopPropagation();
                  setSelectedOverlayId(overlay.id);
                  if(videoRef.current) videoRef.current.pause();
                  setIsPlaying(false);
              }}
            >
              {overlay.text}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] bg-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
                {overlay.type}
              </div>
            </div>
          ))}

          {/* Controls */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={togglePlay}
              className="text-white hover:text-indigo-400 transition-colors"
            >
              {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
            </button>
            <input 
                type="range" 
                min="0" 
                max={userVideo.duration || 100} 
                value={currentTime} 
                onChange={(e) => {
                    const time = parseFloat(e.target.value);
                    if(videoRef.current) videoRef.current.currentTime = time;
                    setCurrentTime(time);
                }}
                className="w-full mt-2 accent-indigo-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
        
        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
             <h3 className="font-semibold text-slate-300 mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-indigo-400" />
                Instructions
             </h3>
             <p className="text-sm text-slate-400">
                 1. Watch the video and click on the detected text boxes to select them.<br/>
                 2. Correct any OCR errors in the text.<br/>
                 3. <strong>Crucial:</strong> Tag the text as <strong>HOOK</strong> (Start), <strong>BODY</strong> (Content), or <strong>CTA</strong> (End) for the AI to understand the structure.
             </p>
        </div>
      </div>

      {/* Right Column: Text List & Editor */}
      <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-900 z-10">
            <h2 className="font-bold text-lg text-white">Detected Text Segments</h2>
            <p className="text-xs text-slate-400">{overlays.length} segments found</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {overlays.map((overlay) => (
                <div 
                    key={overlay.id}
                    onClick={() => {
                        setSelectedOverlayId(overlay.id);
                        if(videoRef.current) {
                            videoRef.current.currentTime = overlay.startTime;
                        }
                    }}
                    className={`
                        p-3 rounded-lg border transition-all cursor-pointer space-y-2
                        ${selectedOverlayId === overlay.id 
                            ? 'bg-indigo-900/20 border-indigo-500' 
                            : 'bg-slate-800/50 border-slate-700 hover:border-slate-600'}
                    `}
                >
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-mono text-slate-500">
                            {Math.floor(overlay.startTime)}s - {Math.floor(overlay.endTime)}s
                        </span>
                        {selectedOverlayId === overlay.id && (
                            <span className="text-xs text-indigo-400 font-bold ml-auto animate-pulse">Editing</span>
                        )}
                    </div>

                    <textarea
                        value={overlay.text}
                        onChange={(e) => updateOverlayText(overlay.id, e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
                        rows={2}
                    />

                    <div className="flex gap-2 pt-1">
                        {[
                            { type: TextType.HOOK, icon: Anchor, label: 'Hook', color: 'text-rose-400 bg-rose-400/10 border-rose-400/20' },
                            { type: TextType.BODY, icon: Type, label: 'Body', color: 'text-sky-400 bg-sky-400/10 border-sky-400/20' },
                            { type: TextType.CTA, icon: Flag, label: 'CTA', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' },
                        ].map((t) => (
                            <button
                                key={t.type}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    updateOverlayType(overlay.id, t.type);
                                }}
                                className={`
                                    flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-medium border transition-all
                                    ${overlay.type === t.type 
                                        ? `${t.color} border-current` 
                                        : 'text-slate-500 border-transparent hover:bg-slate-700'}
                                `}
                            >
                                <t.icon className="w-3 h-3" />
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>
            ))}
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900">
            <button
                onClick={onNext}
                disabled={!hasHook}
                className={`
                    w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all
                    ${hasHook 
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'}
                `}
            >
                {!hasHook ? 'Tag at least one Hook' : 'Generate Variations'}
                <ArrowRight className="w-4 h-4" />
            </button>
        </div>
      </div>
    </div>
  );
};

export default StepEditor;
