import React, { useState } from "react";
import { Layers, ChevronRight } from "lucide-react";
import StepUpload from "./components/StepUpload";
import StepAnalyze from "./components/StepAnalyze";
import StepEditor from "./components/StepEditor";
import StepGenerate from "./components/StepGenerate";
import StepExport from "./components/StepExport";
import { AppStep, VideoFile, TextOverlay, Variation } from "./types";

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.UPLOAD);
  
  // App State
  const [competitorVideo, setCompetitorVideo] = useState<VideoFile | null>(null);
  const [userVideo, setUserVideo] = useState<VideoFile | null>(null);
  const [overlays, setOverlays] = useState<TextOverlay[]>([]);
  const [variations, setVariations] = useState<Variation[]>([]);

  const renderStep = () => {
    switch (currentStep) {
      case AppStep.UPLOAD:
        return (
          <StepUpload
            competitorVideo={competitorVideo}
            userVideo={userVideo}
            onSetCompetitorVideo={setCompetitorVideo}
            onSetUserVideo={setUserVideo}
            onNext={() => setCurrentStep(AppStep.ANALYZE)}
          />
        );
      case AppStep.ANALYZE:
        return (
          <StepAnalyze
            competitorVideo={competitorVideo!}
            onAnalysisComplete={(data) => {
              setOverlays(data);
              setCurrentStep(AppStep.EDIT);
            }}
          />
        );
      case AppStep.EDIT:
        return (
          <StepEditor
            userVideo={userVideo!}
            overlays={overlays}
            setOverlays={setOverlays}
            onNext={() => setCurrentStep(AppStep.GENERATE)}
          />
        );
      case AppStep.GENERATE:
        return (
          <StepGenerate
            overlays={overlays}
            onVariationsGenerated={(data) => {
              setVariations(data);
            }}
            onNext={() => setCurrentStep(AppStep.EXPORT)}
          />
        );
      case AppStep.EXPORT:
        return (
          <StepExport
            variations={variations}
            userVideo={userVideo!}
            overlays={overlays}
          />
        );
      default:
        return null;
    }
  };

  const steps = [
    { id: AppStep.UPLOAD, label: "Upload" },
    { id: AppStep.ANALYZE, label: "Analyze" },
    { id: AppStep.EDIT, label: "Edit Structure" },
    { id: AppStep.GENERATE, label: "AI Generate" },
    { id: AppStep.EXPORT, label: "Export" },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
                <Layers className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Viral<span className="text-indigo-400">Replica</span>
            </span>
          </div>
          
          <nav className="hidden md:flex items-center gap-1">
            {steps.map((step, idx) => (
                <div key={step.id} className="flex items-center">
                    <div 
                        className={`
                            px-3 py-1 rounded-full text-xs font-bold transition-all
                            ${currentStep === step.id 
                                ? 'bg-indigo-600 text-white' 
                                : currentStep > step.id 
                                    ? 'text-emerald-400' 
                                    : 'text-slate-600'}
                        `}
                    >
                        {step.label}
                    </div>
                    {idx < steps.length - 1 && (
                        <div className="w-8 h-[1px] bg-slate-800 mx-2"></div>
                    )}
                </div>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto min-h-screen flex flex-col">
        {renderStep()}
      </main>
    </div>
  );
};

export default App;
