import React from "react";
import { Upload, FileVideo, ArrowRight } from "lucide-react";
import { VideoFile } from "../types";

interface StepUploadProps {
  competitorVideo: VideoFile | null;
  userVideo: VideoFile | null;
  onSetCompetitorVideo: (v: VideoFile) => void;
  onSetUserVideo: (v: VideoFile) => void;
  onNext: () => void;
}

const StepUpload: React.FC<StepUploadProps> = ({
  competitorVideo,
  userVideo,
  onSetCompetitorVideo,
  onSetUserVideo,
  onNext,
}) => {
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (v: VideoFile) => void
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.src = url;
      video.onloadedmetadata = () => {
        setter({
          file,
          url,
          duration: video.duration,
        });
      };
    }
  };

  const isReady = competitorVideo && userVideo;

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white">Upload Footage</h2>
        <p className="text-slate-400">
          Step 1: Provide the source of inspiration and your raw content.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Competitor Video Upload */}
        <div className={`
          relative border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all
          ${competitorVideo ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 hover:border-slate-500 bg-slate-900'}
        `}>
          <input
            type="file"
            accept="video/*"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={(e) => handleFileChange(e, onSetCompetitorVideo)}
          />
          {competitorVideo ? (
            <div className="space-y-3">
              <FileVideo className="w-12 h-12 text-indigo-400 mx-auto" />
              <div>
                <p className="font-semibold text-indigo-200">Competitor Source</p>
                <p className="text-xs text-indigo-300 truncate max-w-[200px]">{competitorVideo.file.name}</p>
                <p className="text-xs text-indigo-400">{Math.round(competitorVideo.duration)}s</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <Upload className="w-12 h-12 text-slate-500 mx-auto" />
              <div>
                <p className="font-semibold text-slate-300">Competitor Video</p>
                <p className="text-sm text-slate-500">Upload the viral hit (MP4)</p>
              </div>
            </div>
          )}
        </div>

        {/* User Video Upload */}
        <div className={`
          relative border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all
          ${userVideo ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-700 hover:border-slate-500 bg-slate-900'}
        `}>
          <input
            type="file"
            accept="video/*"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={(e) => handleFileChange(e, onSetUserVideo)}
          />
          {userVideo ? (
            <div className="space-y-3">
              <FileVideo className="w-12 h-12 text-emerald-400 mx-auto" />
              <div>
                <p className="font-semibold text-emerald-200">Your Raw Footage</p>
                <p className="text-xs text-emerald-300 truncate max-w-[200px]">{userVideo.file.name}</p>
                <p className="text-xs text-emerald-400">{Math.round(userVideo.duration)}s</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <Upload className="w-12 h-12 text-slate-500 mx-auto" />
              <div>
                <p className="font-semibold text-slate-300">Your Raw Video</p>
                <p className="text-sm text-slate-500">The footage to overlay text on</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-center pt-6">
        <button
          onClick={onNext}
          disabled={!isReady}
          className={`
            group flex items-center gap-2 px-8 py-4 rounded-full font-bold text-lg transition-all
            ${isReady 
              ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 scale-100' 
              : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'}
          `}
        >
          Analyze Structure
          <ArrowRight className={`w-5 h-5 transition-transform ${isReady ? 'group-hover:translate-x-1' : ''}`} />
        </button>
      </div>
    </div>
  );
};

export default StepUpload;
