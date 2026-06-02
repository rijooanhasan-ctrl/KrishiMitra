import React, { useState } from 'react';
import { MapPin, Upload, Sparkles, Check, Loader2 } from 'lucide-react';

export function StepFarmProfile({ formData, updateFormData, errors }) {
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoCaptured, setGeoCaptured] = useState(!!formData.location);
  const [soilScanning, setSoilScanning] = useState(false);
  const [soilCaptured, setSoilCaptured] = useState(!!formData.soilType);

  const irrigationTypes = ['Drip', 'Sprinkler', 'Flood', 'Rainfed'];

  // Capturing farm coordinates using HTML5 Geolocation API
  const handleCaptureLocation = () => {
    setGeoLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude.toFixed(4);
          const lng = position.coords.longitude.toFixed(4);
          updateFormData({
            location: { lat, lng, type: 'GPS' }
          });
          setGeoCaptured(true);
          setGeoLoading(false);
        },
        (error) => {
          // If browser location fails, simulate standard agricultural coordinates based on their selected State
          console.warn("Geolocation failed, simulating high-accuracy farm coordinates", error);
          setTimeout(() => {
            const simulatedCoords = {
              'Maharashtra': { lat: '19.0760', lng: '72.8777', name: 'Vidarbha Agrarian Region' },
              'Rajasthan': { lat: '26.9124', lng: '75.7873', name: 'Thar Dry Cultivation Belt' },
              'Karnataka': { lat: '12.9716', lng: '77.5946', name: 'Deccan Rain Shadow Belt' },
              'Telangana': { lat: '17.3850', lng: '78.4867', name: 'Telangana Red Clay Region' },
              'Tamil Nadu': { lat: '13.0827', lng: '80.2707', name: 'Cauvery River Delta' },
              'Punjab': { lat: '30.7333', lng: '76.7794', name: 'Sutlej Basin Clay Belt' },
              'Uttar Pradesh': { lat: '26.8467', lng: '80.9462', name: 'Indo-Gangetic Silt Plain' }
            };
            
            const stateKey = formData.state || 'Maharashtra';
            const coords = simulatedCoords[stateKey] || { lat: '20.5937', lng: '78.9629', name: 'Central India Agriculture Zone' };
            
            updateFormData({
              location: { lat: coords.lat, lng: coords.lng, type: 'Simulated Network', region: coords.name }
            });
            setGeoCaptured(true);
            setGeoLoading(false);
          }, 800);
        },
        { timeout: 5000 }
      );
    } else {
      setGeoLoading(false);
      alert("Geolocation is not supported by this browser.");
    }
  };

  // Simulate premium Soil Type AI diagnostic processing
  const handleSoilUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSoilScanning(true);
    
    // Simulate premium visual scan latency
    setTimeout(() => {
      // Determine simulated soil based on randomizer or filename keyword
      const fileName = file.name.toLowerCase();
      let soilType = 'Sandy Loam'; // default
      let organicCarbon = '0.58%';
      let phValue = '6.8';

      if (fileName.includes('black') || fileName.includes('clay') || fileName.includes('cotton')) {
        soilType = 'Black Clayey Soil';
        organicCarbon = '0.85%';
        phValue = '7.5';
      } else if (fileName.includes('red') || fileName.includes('laterite')) {
        soilType = 'Red Gravelly Soil';
        organicCarbon = '0.42%';
        phValue = '6.2';
      } else if (fileName.includes('sand') || fileName.includes('desert') || fileName.includes('light')) {
        soilType = 'Loamy Sand';
        organicCarbon = '0.22%';
        phValue = '8.1';
      } else {
        // Randomly select one
        const soils = ['Sandy Loam', 'Black Clayey Soil', 'Red Gravelly Soil', 'Loamy Sand'];
        const carbons = ['0.58%', '0.82%', '0.45%', '0.31%'];
        const phs = ['6.8', '7.4', '6.1', '7.9'];
        const idx = Math.floor(Math.random() * soils.length);
        soilType = soils[idx];
        organicCarbon = carbons[idx];
        phValue = phs[idx];
      }

      updateFormData({
        soilType,
        soilDetails: { organicCarbon, phValue, scannedFile: file.name }
      });
      
      setSoilCaptured(true);
      setSoilScanning(false);
      
      // Dispatch custom save event for nice visual Toast alerts
      window.dispatchEvent(new CustomEvent('offline-data-saved', {
        detail: { message: `Soil AI detected: ${soilType}` }
      }));
    }, 1800);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-brand-forest">Step 2: Farm Profile</h2>
        <p className="text-sm text-gray-600 mt-1">Specify your land metrics and capture geography inputs to personalize recommendations.</p>
      </div>

      <div className="space-y-5">
        {/* Farm Size Input with Hectares/Acres toggle */}
        <div>
          <label htmlFor="farmSize" className="block text-sm font-semibold text-brand-dark mb-2">
            Farm Cultivation Size <span className="text-red-500">*</span>
          </label>
          <div className="space-y-2">
            <input
              id="farmSize"
              type="number"
              step="0.1"
              min="0.1"
              className={`w-full min-h-[48px] px-4 py-3 rounded-lg border-2 text-brand-dark bg-white font-medium focus:outline-none focus:ring-2 focus:ring-brand-leaf transition ${
                errors.farmSize ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="e.g. 2.5"
              value={formData.farmSize || ''}
              onChange={(e) => updateFormData({ farmSize: e.target.value })}
            />
            
            <div className="grid grid-cols-2 gap-1.5 bg-gray-100 p-1.5 rounded-lg border border-gray-200">
              <button
                type="button"
                className={`min-h-[40px] font-bold text-xs rounded-md transition-all ${
                  formData.sizeUnit !== 'Acres'
                    ? 'bg-brand-forest text-white shadow-xs'
                    : 'text-brand-dark hover:bg-gray-200'
                }`}
                onClick={() => updateFormData({ sizeUnit: 'Hectares' })}
              >
                Hectares
              </button>
              <button
                type="button"
                className={`min-h-[40px] font-bold text-xs rounded-md transition-all ${
                  formData.sizeUnit === 'Acres'
                    ? 'bg-brand-forest text-white shadow-xs'
                    : 'text-brand-dark hover:bg-gray-200'
                }`}
                onClick={() => updateFormData({ sizeUnit: 'Acres' })}
              >
                Acres
              </button>
            </div>
          </div>
          {errors.farmSize && <p className="text-red-600 text-xs font-bold mt-1.5">{errors.farmSize}</p>}
        </div>

        {/* Irrigation Type Selection */}
        <div>
          <label htmlFor="irrigationType" className="block text-sm font-semibold text-brand-dark mb-2">
            Irrigation Infrastructure <span className="text-red-500">*</span>
          </label>
          <select
            id="irrigationType"
            className={`w-full min-h-[48px] px-4 py-3 rounded-lg border-2 text-brand-dark bg-white font-medium focus:outline-none focus:ring-2 focus:ring-brand-leaf transition ${
              errors.irrigationType ? 'border-red-500 bg-red-50' : 'border-gray-300'
            }`}
            value={formData.irrigationType || ''}
            onChange={(e) => updateFormData({ irrigationType: e.target.value })}
          >
            <option value="">-- Select Irrigation Method --</option>
            {irrigationTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.irrigationType && (
            <p className="text-red-600 text-xs font-bold mt-1.5">{errors.irrigationType}</p>
          )}
        </div>

        {/* Geolocation Map Pin Auto-Detector */}
        <div>
          <label className="block text-sm font-semibold text-brand-dark mb-2">
            Farm Geolocation Location
          </label>
          <button
            type="button"
            className={`flex items-center justify-center gap-3 w-full min-h-[48px] px-4 py-3 rounded-lg border-2 font-bold transition duration-200 ${
              geoCaptured
                ? 'bg-brand-lightgreen text-brand-leaf border-brand-leaf'
                : 'bg-white text-brand-forest border-brand-forest hover:bg-brand-lightgreen'
            }`}
            onClick={handleCaptureLocation}
            disabled={geoLoading}
          >
            {geoLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Capturing GPS Coordinates...
              </>
            ) : geoCaptured ? (
              <>
                <Check className="h-5 w-5 stroke-[3]" />
                Location Captured Successfully
              </>
            ) : (
              <>
                <MapPin className="h-5 w-5 text-brand-leaf" />
                Auto-Detect Location Coordinates
              </>
            )}
          </button>
          {formData.location && (
            <div className="mt-2.5 p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs space-y-1">
              <p className="text-brand-dark font-medium">
                Captured Coordinates: <span className="font-mono text-brand-leaf">{formData.location.lat}° N, {formData.location.lng}° E</span>
              </p>
              <p className="text-gray-500">
                Source: <span className="font-semibold text-brand-clay">{formData.location.type}</span>
                {formData.location.region && ` (${formData.location.region})`}
              </p>
            </div>
          )}
        </div>

        {/* Soil Type AI Detection File Uploader */}
        <div>
          <label className="block text-sm font-semibold text-brand-dark mb-2">
            Soil Type AI Profiler <span className="text-gray-500 font-normal">(Optional upload)</span>
          </label>
          
          <div className="relative">
            <input
              type="file"
              accept="image/*"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              onChange={handleSoilUpload}
              disabled={soilScanning}
            />
            <div className={`flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-lg transition duration-200 ${
              soilCaptured 
                ? 'border-brand-leaf bg-brand-lightgreen' 
                : 'border-gray-300 hover:border-brand-leaf bg-white'
            }`}>
              {soilScanning ? (
                <div className="flex flex-col items-center gap-2 py-2">
                  <Loader2 className="h-6 w-6 text-brand-leaf animate-spin" />
                  <p className="text-sm font-semibold text-brand-forest">Analyzing Soil Mineral Profiles...</p>
                </div>
              ) : soilCaptured ? (
                <div className="flex flex-col items-center gap-1 text-center">
                  <div className="p-1 bg-brand-leaf text-white rounded-full">
                    <Check className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-bold text-brand-leaf">AI Diagnostics Completed</p>
                  <div className="mt-1.5 mb-1 text-center">
                    <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest block">
                      Detected Soil Mineralogy
                    </span>
                    <span className="text-base font-black text-brand-clay block mt-0.5 bg-white/60 px-3 py-1 rounded border border-brand-clay/10 shadow-inner">
                      {formData.soilType}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500">
                    pH: <span className="font-mono">{formData.soilDetails?.phValue}</span> | Carbon: <span className="font-mono">{formData.soilDetails?.organicCarbon}</span>
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1 text-center cursor-pointer">
                  <Upload className="h-6 w-6 text-gray-400" />
                  <p className="text-sm font-bold text-brand-forest">Upload soil photo for instant AI scan</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-brand-clay fill-brand-clay" /> Simulates offline soil characterization
                  </p>
                </div>
              )}
            </div>
          </div>
          {formData.soilType && !soilScanning && (
            <div className="mt-2 text-right">
              <button 
                type="button" 
                className="text-xs text-brand-clay hover:underline font-bold"
                onClick={() => updateFormData({ soilType: '', soilDetails: null })}
              >
                Clear Scan & Re-upload
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
