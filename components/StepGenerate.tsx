import React, { useEffect, useState } from "react";
import { Sparkles, RefreshCw, Check, AlertTriangle } from "lucide-react";
import { TextOverlay, Variation } from "../types";
import { generateVariations } from "../services/geminiService";

interface StepGenerateProps {
  overlays: TextOverlay[];
  onVariationsGenerated: (vars: Variation[]) => void;
  onNext: () => void;
}

const StepGenerate: React.FC<StepGenerateProps> = ({
  overlays,
  onVariationsGenerated,
  onNext,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [localVariations, setLocalVariations] = useState<Variation[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const runGeneration = async () => {
    setLoading(true);
    setError(null);
    try {
      const vars = await generateVariations(overlays);
      setLocalVariations(vars);
      onVariationsGenerated(vars);
    } catch (err) {
      console.error(err);
      setError("Failed to generate variations. Check your API Key or try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Run initial generation on mount
    runGeneration();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleSelection = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] space-y-6 animate-fade-in">
        <div className="relative">
          <Sparkles className="w-16 h-16 text-indigo-500 animate-pulse" />
          <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full animate-ping"></div>
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white">Gemini is Brainstorming</h2>
          <p className="text-slate-400">Applying viral psychology (Fear, Greed, Humor)...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] space-y-4 animate-fade-in">
        <AlertTriangle className="w-12 h-12 text-red-500" />
        <p className="text-red-300">{error}</p>
        <button
          onClick={runGeneration}
          className="px-6 py-2 bg-indigo-600 rounded-lg text-white hover:bg-indigo-500"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Select Your Winners</h2>
          <p className="text-slate-400">Choose the variations you want to render.</p>
        </div>
        <button
          onClick={runGeneration}
          className="flex items-center gap-2 px-4 py-2 text-sm bg-slate-800 hover:bg-slate-700 rounded-lg text-indigo-400 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Regenerate
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {localVariations.map((variation) => {
          const isSelected = selectedIds.has(variation.id);
          // Preview just the hook for the card
          const hookId = overlays.find(o => o.type === 'HOOK')?.id;
          const hookText = hookId ? variation.content[hookId] : "No Hook";

          return (
            <div
              key={variation.id}
              onClick={() => toggleSelection(variation.id)}
              className={`
                relative p-5 rounded-xl border-2 cursor-pointer transition-all hover:scale-[1.02]
                ${isSelected 
                  ? 'border-indigo-500 bg-indigo-500/10' 
                  : 'border-slate-800 bg-slate-900 hover:border-slate-600'}
              `}
            >
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 border border-slate-700 px-2 py-1 rounded">
                    {variation.angle}
                </span>
                {isSelected && (
                  <div className="bg-indigo-500 rounded-full p-1">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
              
              <h3 className="font-bold text-lg text-white mb-2">{variation.title}</h3>
              <div className="bg-black/30 p-3 rounded text-sm text-slate-300 font-medium italic border-l-2 border-indigo-500">
                "{hookText}"
              </div>
              
              <div className="mt-4 flex gap-2">
                 {/* Visual hint of other segments */}
                 {Object.keys(variation.content).length > 1 && (
                     <div className="flex gap-1">
                        {[...Array(Math.min(3, Object.keys(variation.content).length - 1))].map((_, i) => (
                            <div key={i} className="h-1.5 w-6 bg-slate-700 rounded-full"></div>
                        ))}
                     </div>
                 )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pt-6 border-t border-slate-800">
        <button
          onClick={onNext} // In a real app, pass selectedIds to render specific ones.
          className="px-8 py-3 bg-white text-black font-bold rounded-lg hover:bg-slate-200 transition-colors shadow-lg shadow-white/10"
        >
          Render {selectedIds.size > 0 ? selectedIds.size : 'All'} Variations
        </button>
      </div>
    </div>
  );
};

export default StepGenerate;
