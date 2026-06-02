import React, { useState, useEffect } from 'react';
import { Play, Square, Droplet, Clock, Check, AlertCircle } from 'lucide-react';

export function IrrigationTimer({ irrigationData }) {
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [completed, setCompleted] = useState(false);

  // Convert "1.5 Hours" to seconds for simulation
  const getSecondsFromDuration = (durationStr) => {
    const hours = parseFloat(durationStr);
    return isNaN(hours) ? 7200 : Math.round(hours * 3600);
  };

  useEffect(() => {
    let timer = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setCompleted(true);
            // Dispatch a local save alert when watering is done!
            window.dispatchEvent(new CustomEvent('offline-data-saved', {
              detail: { message: 'Daily watering schedule completed!' }
            }));
            return 0;
          }
          return prev - 1; 
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  const handleStartTimer = () => {
    setCompleted(false);
    const totalSeconds = getSecondsFromDuration(irrigationData.duration);
    setTimeLeft(totalSeconds);
    setIsRunning(true);
    
    window.dispatchEvent(new CustomEvent('offline-data-saved', {
      detail: { message: 'Irrigation timer activated' }
    }));
  };

  const handleStopTimer = () => {
    setIsRunning(false);
    window.dispatchEvent(new CustomEvent('offline-data-saved', {
      detail: { message: 'Irrigation timer stopped' }
    }));
  };

  // Format seconds to text: e.g. "01:30:00"
  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    
    const pad = (num) => String(num).padStart(2, '0');
    
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  };

  return (
    <div className="bg-brand-cardBg border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
      {/* Header */}
      <div>
        <h3 className="font-bold text-brand-forest text-base">Smart Irrigation Scheduler</h3>
        <p className="text-xs text-gray-500">Soil moisture calculated auto-irrigation timings</p>
      </div>

      {/* Main recommendation Display Card */}
      <div className="flex items-center gap-4 bg-brand-lightgreen/40 p-4 border border-brand-leaf/10 rounded-xl">
        <div className={`p-3 rounded-full ${isRunning ? 'bg-brand-sky text-white animate-bounce' : 'bg-brand-leaf text-white'}`}>
          <Droplet size={24} className={isRunning ? 'fill-white animate-pulse' : ''} />
        </div>

        <div className="flex-1">
          <span className="text-xs text-gray-500 font-bold block uppercase tracking-wider">
            Today's Recommended Run
          </span>
          <span className="text-2xl font-black text-brand-dark tracking-tight">
            {irrigationData.duration}
          </span>
          <p className="text-[10px] text-brand-leaf font-bold mt-0.5">
            {irrigationData.status}
          </p>
        </div>
      </div>

      {/* Timer details grid */}
      <div className="grid grid-cols-2 gap-3.5 text-xs">
        <div className="p-3 border border-gray-150 bg-gray-50/50 rounded-lg">
          <span className="text-gray-500 font-semibold block mb-0.5">Preferred Time slot:</span>
          <span className="font-bold text-brand-dark flex items-center gap-1">
            <Clock size={12} className="text-brand-clay" /> {irrigationData.schedule}
          </span>
        </div>

        <div className="p-3 border border-gray-150 bg-gray-50/50 rounded-lg">
          <span className="text-gray-500 font-semibold block mb-0.5">Pump Valve State:</span>
          {isRunning ? (
            <span className="font-black text-brand-sky flex items-center gap-1 animate-pulse">
              ● Watering Active
            </span>
          ) : completed ? (
            <span className="font-black text-brand-leaf flex items-center gap-1">
              ✓ Sated (Completed)
            </span>
          ) : (
            <span className="font-bold text-gray-500">Standby (Inactive)</span>
          )}
        </div>
      </div>

      {/* Running timer widget block */}
      {isRunning && (
        <div className="p-3 bg-blue-50 border border-brand-sky/20 rounded-lg flex flex-col items-center justify-center space-y-1.5 animate-fade-in">
          <span className="text-[10px] font-black uppercase text-brand-sky tracking-wider block">
            Irrigation Timer Active
          </span>
          <div className="flex items-center gap-2">
            <LoaderCircleAnimation />
            <span className="text-lg font-black text-brand-dark">
              {formatTime(timeLeft)} remaining
            </span>
          </div>
          <span className="text-[9px] text-gray-500">
            Water pressure: 2.4 bar | Flow Rate: 12 L/min
          </span>
        </div>
      )}

      {completed && !isRunning && (
        <div className="p-3 bg-brand-lightgreen border border-brand-leaf/25 rounded-lg flex items-center gap-2 text-brand-leaf font-semibold text-xs justify-center animate-bounce">
          <Check size={14} className="stroke-[3]" />
          Today's irrigation cycle completed successfully!
        </div>
      )}

      {/* Pump Controller Button triggers */}
      <div>
        {isRunning ? (
          <button
            type="button"
            className="w-full flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold rounded-lg transition cursor-pointer"
            onClick={handleStopTimer}
          >
            <Square size={16} className="fill-white" />
            Stop Timer
          </button>
        ) : (
          <button
            type="button"
            className="w-full flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 bg-brand-forest hover:bg-brand-leaf active:scale-95 text-white font-bold rounded-lg transition cursor-pointer"
            onClick={handleStartTimer}
            disabled={irrigationData.duration === '0.0 Hours'}
          >
            <Play size={16} className="fill-white" />
            Start Timer
          </button>
        )}
      </div>
    </div>
  );
}

// Subtle spinning water flow helper animation icon
function LoaderCircleAnimation() {
  return (
    <span className="relative flex h-3 w-3">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-sky opacity-75"></span>
      <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-sky"></span>
    </span>
  );
}
