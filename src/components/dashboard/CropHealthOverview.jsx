import React, { useState } from 'react';
import { Camera, Image as ImageIcon, CheckCircle, AlertCircle, Loader2, Play } from 'lucide-react';

export function CropHealthOverview({ landPhoto, onUpdatePhoto, scanHistory = [] }) {
  const [uploading, setUploading] = useState(false);
  const [pendingPhoto, setPendingPhoto] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanStage, setScanStage] = useState('');

  const latestScan = scanHistory[0]; // grab the most recent scan

  // Compressing image file to ultra-compact base64 for safe offline LocalStorage limits
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        // Use a lightweight HTML5 canvas to resize/compress the photo
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 400; // Keep image extremely compact for storage limits
        const scale = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Export as low-quality JPEG string
        const base64DataUrl = canvas.toDataURL('image/jpeg', 0.6);
        
        // Instead of triggering scan immediately, hold it in pendingPhoto state
        setPendingPhoto({ name: file.name, dataUrl: base64DataUrl });
        setUploading(false);

        // Dispatch sync notification toast
        window.dispatchEvent(new CustomEvent('offline-data-saved', {
          detail: { message: 'Foliage photo loaded. Ready to scan.' }
        }));
      };
    };
    reader.readAsDataURL(file);
  };

  // Run visual offline AI diagnostics scan progress bar
  const handleRunDiagnostics = () => {
    if (!pendingPhoto) return;
    
    setScanning(true);
    
    const stages = [
      'Isolating chlorophyll zones...',
      'Analyzing foliage contours...',
      'Comparing pathogen database...',
      'Matching cellular damage margins...'
    ];

    let currentStageIdx = 0;
    setScanStage(stages[0]);

    const interval = setInterval(() => {
      currentStageIdx++;
      if (currentStageIdx < stages.length) {
        setScanStage(stages[currentStageIdx]);
      } else {
        clearInterval(interval);
        
        // 1. Submit scan to database
        onUpdatePhoto(pendingPhoto.dataUrl, pendingPhoto.name);
        
        // 2. Clear visual pending state
        setPendingPhoto(null);
        setScanning(false);
        setScanStage('');
      }
    }, 600);
  };

  return (
    <div className="bg-brand-cardBg border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
      <div>
        <h3 className="font-bold text-brand-forest text-base">Crop Health Status</h3>
        <p className="text-xs text-gray-500">Visual mapping of soil and plant condition</p>
      </div>

      {/* Picture Frame Layout */}
      <div className="relative group rounded-xl overflow-hidden bg-gray-100 aspect-video border border-gray-200 flex items-center justify-center">
        {pendingPhoto ? (
          <img
            src={pendingPhoto.dataUrl}
            alt="Pending AI diagnostic scan"
            className="w-full h-full object-cover"
          />
        ) : landPhoto ? (
          <img
            src={landPhoto}
            alt="Farmer's cultivation land"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-6 text-gray-400">
            <ImageIcon size={40} className="stroke-[1.5] mb-2 text-brand-leaf/40" />
            <p className="text-sm font-bold text-brand-forest">No crop photo recorded yet</p>
            <p className="text-[10px] text-gray-500 mt-1 max-w-[200px]">
              Take or upload a photo of your field to trace vegetative maturity.
            </p>
          </div>
        )}

        {/* Loading overlay */}
        {uploading && (
          <div className="absolute inset-0 bg-black/60 z-20 flex flex-col items-center justify-center text-white">
            <Loader2 className="h-7 w-7 animate-spin text-brand-lightgreen" />
            <span className="text-xs font-bold mt-2">Compressing offline...</span>
          </div>
        )}

        {/* Floating Upload Trigger Overlay */}
        <div className="absolute bottom-3 right-3 z-10">
          <label className="flex items-center gap-2 min-h-[40px] px-3.5 py-2 bg-brand-forest hover:bg-brand-leaf active:scale-95 text-white text-xs font-bold rounded-lg cursor-pointer shadow-md transition">
            <Camera size={14} />
            Update Photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
              disabled={uploading || scanning}
            />
          </label>
        </div>
      </div>

      {/* Segmented active CTA triggers */}
      {pendingPhoto && !scanning && (
        <button
          type="button"
          className="w-full flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 bg-brand-forest hover:bg-brand-leaf active:scale-95 text-white font-bold rounded-lg transition shadow-md animate-fade-in"
          onClick={handleRunDiagnostics}
        >
          <Play size={14} className="fill-white" />
          Start AI Diagnostic Scan
        </button>
      )}

      {/* Progress animation spinner */}
      {scanning && (
        <div className="p-4 bg-amber-50 border border-brand-clay/20 rounded-lg flex flex-col items-center justify-center space-y-1.5 animate-pulse">
          <Loader2 className="h-5 w-5 text-brand-clay animate-spin" />
          <span className="text-[10px] font-black text-brand-forest uppercase tracking-wider">
            Running Offline AI Diagnostics...
          </span>
          <span className="text-[10px] text-gray-500 font-bold">
            {scanStage}
          </span>
        </div>
      )}

      {/* Diagnostics status badge block */}
      <div className="border border-gray-150 rounded-xl p-3 bg-gray-50/50 flex items-start gap-3">
        {latestScan && !latestScan.status.toLowerCase().includes('healthy') ? (
          <div className="p-1.5 bg-red-100 text-red-700 rounded-lg mt-0.5">
            <AlertCircle size={18} className="stroke-[2.5]" />
          </div>
        ) : (
          <div className="p-1.5 bg-brand-lightgreen text-brand-leaf rounded-lg mt-0.5">
            <CheckCircle size={18} className="stroke-[2.5]" />
          </div>
        )}

        <div className="flex-1 text-xs">
          <p className="text-gray-500 font-semibold">Latest Health Scanning:</p>
          {latestScan ? (
            <div className="mt-1">
              <span className={`inline-block font-extrabold text-sm ${
                latestScan.status.toLowerCase().includes('healthy') ? 'text-brand-leaf' : 'text-red-600'
              }`}>
                {latestScan.status}
              </span>
              <p className="text-gray-500 text-[10px] mt-0.5">
                Scanned on: <span className="font-mono">{latestScan.date}</span> (Crop: {latestScan.crop})
              </p>
            </div>
          ) : (
            <p className="text-brand-dark font-medium mt-1 text-sm">
              Healthy & Sown | Ready for diagnostic scan.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
