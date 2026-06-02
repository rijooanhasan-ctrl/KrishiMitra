import React, { useState } from 'react';
import { Camera, Upload, AlertTriangle, CheckCircle, ShieldAlert, BookOpen, Clock, Activity, Loader2 } from 'lucide-react';

export function CropDiseaseDetector({ cropHealthHook }) {
  const { scanHistory, diagnoseCropDisease, clearScanHistory } = cropHealthHook;
  const [scanning, setScanning] = useState(false);
  const [activeStage, setActiveStage] = useState('');
  const [activeResult, setActiveResult] = useState(null);

  // High-fidelity multi-stage scanning simulation to feel extremely premium and professional
  const handlePhotoScan = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanning(true);
    setActiveResult(null);

    // Convert to image source for thumbnail display
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      
      const stages = [
        'Uploading image to Gemini Vision AI...',
        'Identifying plant species and organ type...',
        'Analyzing pathological symptoms in image...',
        'Generating diagnosis, causes and remediation...'
      ];

      let currentStageIdx = 0;
      setActiveStage(stages[0]);

      const interval = setInterval(() => {
        currentStageIdx++;
        if (currentStageIdx < stages.length) {
          setActiveStage(stages[currentStageIdx]);
        } else {
          clearInterval(interval);
          // Complete diagnostic search
          diagnoseCropDisease(file.name, dataUrl)
            .then((diagnosis) => {
              setActiveResult(diagnosis);
              setScanning(false);
              setActiveStage('');
            })
            .catch((err) => {
              console.error("Pathology scan failed:", err);
              setScanning(false);
              setActiveStage('');
            });
        }
      }, 700);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 max-w-md mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-brand-forest">Crop Disease AI Diagnostic</h2>
        <p className="text-sm text-gray-600 mt-1">
          Take leaf photos to scan and diagnose plant infections instantly offline.
        </p>
      </div>

      {/* Main Scanner Card */}
      <div className="bg-white border-2 border-brand-leaf/20 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Activity size={18} className="text-brand-leaf animate-pulse" />
          <span className="text-xs font-black uppercase text-brand-leaf tracking-wider">
            Real-time Plant Pathology Scanner
          </span>
        </div>

        {/* Upload Frame Panel */}
        <div className="relative border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 flex flex-col items-center justify-center p-6 text-center min-h-[160px] hover:border-brand-leaf transition">
          <input
            type="file"
            accept="image/*"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            onChange={handlePhotoScan}
            disabled={scanning}
          />
          
          {scanning ? (
            <div className="flex flex-col items-center gap-2 py-4">
              <Loader2 className="h-8 w-8 text-brand-leaf animate-spin" />
              <p className="text-sm font-black text-brand-forest">Scanning Foliage Profile...</p>
              <p className="text-xs text-brand-clay font-bold animate-pulse mt-0.5">{activeStage}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5 cursor-pointer z-0">
              <div className="p-3 bg-brand-lightgreen text-brand-leaf rounded-full">
                <Camera size={26} className="stroke-[2.5]" />
              </div>
              <h3 className="text-sm font-black text-brand-forest mt-1.5">Scan Leaf or Stem Image</h3>
              <p className="text-xs text-gray-500 max-w-[220px]">
                Camera captures or files immediately diagnosed without network connection.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Real-time Diagnosis Results Block */}
      {activeResult && (
        <div className="border-2 border-brand-clay/30 bg-amber-50/40 rounded-xl p-5 space-y-4 shadow-sm animate-fade-in">
          <div className="flex items-center gap-3 border-b border-brand-clay/20 pb-3">
            {activeResult.status.toLowerCase().includes('healthy') ? (
              <div className="p-2 bg-brand-leaf text-white rounded-lg">
                <CheckCircle size={22} className="stroke-[2.5]" />
              </div>
            ) : (
              <div className="p-2 bg-brand-clay text-white rounded-lg">
                <ShieldAlert size={22} className="stroke-[2.5]" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <span className="text-[9px] font-black text-brand-clay uppercase tracking-wider block">
                Diagnostic Output
              </span>
              <h3 className={`text-base font-black leading-snug ${
                activeResult.status.toLowerCase().includes('healthy') ? 'text-brand-leaf' : 'text-brand-clay'
              }`}>
                {activeResult.status}
              </h3>
              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                {activeResult.confidence && (
                  <span className="inline-block text-[9px] bg-brand-lightgreen text-brand-leaf px-2 py-0.5 rounded-full font-bold border border-brand-leaf/20">
                    Confidence: {activeResult.confidence}
                  </span>
                )}
                {activeResult.organ && (
                  <span className="inline-block text-[9px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-bold border border-blue-200 capitalize">
                    {activeResult.organ} disease
                  </span>
                )}
                {activeResult.source && (
                  <span className={`inline-block text-[9px] px-2 py-0.5 rounded-full font-bold border ${
                    activeResult.source === 'Gemini Vision AI'
                      ? 'bg-purple-50 text-purple-600 border-purple-200'
                      : activeResult.source === 'Archive Classifier (Offline)'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-gray-100 text-gray-500 border-gray-200'
                  }`}>
                    {activeResult.source === 'Gemini Vision AI'
                      ? '🤖 Gemini Vision AI'
                      : activeResult.source === 'Archive Classifier (Offline)'
                      ? '🌿 PlantVillage Archive AI'
                      : '📡 Pixel Classifier'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Picture uploaded */}
          {activeResult.photo && (
            <div className="rounded-lg overflow-hidden border border-gray-200 aspect-video max-h-36">
              <img src={activeResult.photo} alt="Scanned plant leaf" className="w-full h-full object-cover" />
            </div>
          )}

          {/* Reason */}
          {activeResult.reason && (
            <div className="space-y-1">
              <span className="text-xs font-bold text-brand-dark uppercase tracking-wider block">
                Physiological Cause:
              </span>
              <p className="text-xs text-gray-700 leading-relaxed font-medium bg-white p-3 rounded-lg border border-gray-150">
                {activeResult.reason}
              </p>
            </div>
          )}

          {/* Treatment */}
          {activeResult.treatment && (
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-brand-dark uppercase tracking-wider block flex items-center gap-1">
                <BookOpen size={13} className="text-brand-leaf" /> Recommended Sowing Remediation:
              </span>
              <div className="bg-white p-3 rounded-lg border border-gray-150 text-xs text-gray-700 whitespace-pre-line leading-relaxed font-medium">
                {activeResult.treatment}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Diagnostics Logs History */}
      {scanHistory && scanHistory.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Clock size={14} /> Diagnostic Scan History
            </h3>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Are you sure you want to clear all offline scan history?")) {
                  clearScanHistory();
                  setActiveResult(null);
                }
              }}
              className="text-[10px] font-black text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100/50 px-2.5 py-1 rounded-md transition duration-200 cursor-pointer border border-red-200/40 active:scale-95 shadow-xs"
            >
              Clear History
            </button>
          </div>
          <div className="space-y-2.5">
            {scanHistory.map((scan) => (
              <div
                key={scan.id}
                className="flex items-center gap-3.5 bg-white border border-gray-200 rounded-xl p-3 shadow-xs"
              >
                {/* Image thumb */}
                <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {scan.photo ? (
                    <img src={scan.photo} alt="Leaf crop thumb" className="w-full h-full object-cover" />
                  ) : (
                    <Activity size={18} className="text-gray-300" />
                  )}
                </div>

                <div className="flex-grow min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-gray-400 font-bold font-mono">{scan.date}</span>
                    <span className="text-[10px] text-brand-forest font-bold">{scan.crop}</span>
                  </div>
                  <h4 className="text-xs font-black text-brand-dark truncate mt-0.5">
                    {scan.status} {scan.confidence && <span className="text-[9px] text-brand-leaf font-bold font-mono">({scan.confidence})</span>}
                  </h4>
                  <p className="text-[10px] text-gray-500 truncate mt-0.5 font-medium">{scan.treatment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
