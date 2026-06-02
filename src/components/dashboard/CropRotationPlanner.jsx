import React, { useState } from 'react';
import { Sprout, Award, TrendingUp, CheckCircle, ChevronRight, Info, AlertTriangle } from 'lucide-react';

const ROTATION_DATA = {
  Paddy: [
    { crop: 'Chickpea (Chana)', profit: 45000, nRecovery: 80, organicMatter: 65, pestBreak: 70, benefits: 'Fixes atmospheric nitrogen, breaks cereal pest cycles, and requires 60% less water than continuous cereals.' },
    { crop: 'Moong Bean (Mung)', profit: 48000, nRecovery: 90, organicMatter: 75, pestBreak: 75, benefits: 'Ultra-short 60-day legume. Enhances soil structure and adds rich green biomass when tilled back into soil.' },
    { crop: 'Mustard (Sarson)', profit: 42000, nRecovery: 50, organicMatter: 55, pestBreak: 80, benefits: 'Deep taproot system opens compacted soils. Glucosinolates acts as a natural soil bio-fumigant.' }
  ],
  Wheat: [
    { crop: 'Pigeon Pea (Tur)', profit: 52000, nRecovery: 85, organicMatter: 70, pestBreak: 65, benefits: 'Deep roots pull nutrients from subsoil layers. Highly drought-tolerant and rich in soil nitrogen fixation.' },
    { crop: 'Soybean', profit: 46000, nRecovery: 88, organicMatter: 72, pestBreak: 75, benefits: 'Forms excellent symbiotic root nodules. Dramatically improves soil aggregation and water retention capacity.' },
    { crop: 'Groundnut (Mungfali)', profit: 50000, nRecovery: 78, organicMatter: 68, pestBreak: 70, benefits: 'Dense foliage minimizes weed growth. Leaves behind high-nitrogen foliage residues after harvest.' }
  ],
  Tomato: [
    { crop: 'Maize (Corn)', profit: 38000, nRecovery: 45, organicMatter: 85, pestBreak: 85, benefits: 'Heavy organic stalks restore soil carbon. Fibrous root structures suppress root-knot nematodes.' },
    { crop: 'Marigold & Cowpea', profit: 35000, nRecovery: 75, organicMatter: 70, pestBreak: 95, benefits: 'Marigold root exudates destroy nematodes. Cowpea provides absolute groundcover against erosion.' },
    { crop: 'Onion', profit: 44000, nRecovery: 35, organicMatter: 50, pestBreak: 75, benefits: 'Allium exudates act as natural soil bactericides. Decreases solanaceous fungal pathogen accumulation.' }
  ],
  Onion: [
    { crop: 'Wheat', profit: 42000, nRecovery: 40, organicMatter: 65, pestBreak: 70, benefits: 'Restores subsoil structure and nutrient balance after shallow-rooted onion harvesting cycles.' },
    { crop: 'Green Manure (Dhaincha)', profit: 15000, nRecovery: 95, organicMatter: 90, pestBreak: 85, benefits: 'Inexpensive restorative crop. Tilled directly into soil to dramatically boost organic carbon.' },
    { crop: 'Millet (Bajra)', profit: 30000, nRecovery: 50, organicMatter: 70, pestBreak: 80, benefits: 'Highly drought-resilient. Extracts deep trace minerals and breaks all shallow root fungal cycles.' }
  ],
  Cotton: [
    { crop: 'Groundnut', profit: 48000, nRecovery: 82, organicMatter: 68, pestBreak: 75, benefits: 'Restores nitrogen spent by heavy feeding cotton. Groundcover prevents monsoon soil erosion.' },
    { crop: 'Black Gram (Urad)', profit: 40000, nRecovery: 78, organicMatter: 60, pestBreak: 70, benefits: 'Quick maturing legume restoring soil biology. Requires minimal water during growth cycles.' },
    { crop: 'Sorghum (Jowar)', profit: 32000, nRecovery: 45, organicMatter: 80, pestBreak: 75, benefits: 'Densely rooted structure breaks soil layers. High biomass residues enrich soil carbon.' }
  ],
  Default: [
    { crop: 'Cowpea (Lobia)', profit: 36000, nRecovery: 85, organicMatter: 70, pestBreak: 75, benefits: 'Highly active nitrogen fixer. Dense vine structure suppresses weeds and conserves moisture.' },
    { crop: 'Chickpea', profit: 42000, nRecovery: 80, organicMatter: 60, pestBreak: 70, benefits: 'Deep taproot system opens up compacted soils. Extremely high market demand in winter.' },
    { crop: 'Mustard', profit: 40000, nRecovery: 50, organicMatter: 55, pestBreak: 72, benefits: 'Natural bio-fumigation properties cleanse soil pathogens. Low water and input costs.' }
  ]
};

const TIMELINE_STEPS = [
  { day: 'Day 1-5', title: 'Post-Harvest Deep Tilling', desc: 'Till soil deep to expose deep-dwelling weed seeds and soil pests to solarization.' },
  { day: 'Day 6-10', title: 'Organic Manure Incorporation', desc: 'Spread 2-3 tons of decomposed compost per acre to enrich organic carbon indexes.' },
  { day: 'Day 11-12', title: 'Rhizobium Seed Treatment', desc: 'Treat legume seeds with bio-fertilizer inoculants to maximize nitrogen nodule formations.' },
  { day: 'Day 13-15', title: 'Restorative Sowing Window', desc: 'Sow at optimal moisture levels to ensure 98% germination and strong seedling vigor.' }
];

export function CropRotationPlanner({ profile }) {
  // Extract active crops or fallback
  const farmerCrops = Array.isArray(profile?.crops) && profile.crops.length > 0 
    ? profile.crops.filter(c => ROTATION_DATA[c])
    : ['Paddy', 'Wheat', 'Tomato', 'Onion', 'Cotton'];
    
  const [selectedBaseCrop, setSelectedBaseCrop] = useState(farmerCrops[0] || 'Paddy');
  const [activeRotationIdx, setActiveRotationIdx] = useState(0);

  const rotations = ROTATION_DATA[selectedBaseCrop] || ROTATION_DATA.Default;
  const currentRotation = rotations[activeRotationIdx] || rotations[0];

  // Simulated yield increase comparing Continuous monoculture vs Legume rotation
  const yieldGain = Math.round(15 + (currentRotation.nRecovery / 10));
  const estimatedInputSavings = Math.round(2000 + (currentRotation.nRecovery * 30));

  return (
    <div className="bg-brand-cardBg border border-gray-200 rounded-xl p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-150 pb-3">
        <div>
          <h3 className="font-bold text-brand-forest text-base flex items-center gap-1.5">
            <Sprout className="text-brand-leaf animate-pulse" size={18} />
            Crop Rotation & Soil Advisor
          </h3>
          <p className="text-xs text-gray-500">Restore soil health dynamically using crop science</p>
        </div>
        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
          Agronomy Engine
        </span>
      </div>

      {/* Select Current Base Crop */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
          Current Crop Sown:
        </label>
        <div className="flex flex-wrap gap-2">
          {farmerCrops.map((crop) => (
            <button
              key={crop}
              type="button"
              onClick={() => {
                setSelectedBaseCrop(crop);
                setActiveRotationIdx(0);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-black transition cursor-pointer border ${
                selectedBaseCrop === crop
                  ? 'bg-brand-forest text-white border-brand-forest shadow-sm'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border-gray-200'
              }`}
            >
              {crop}
            </button>
          ))}
        </div>
      </div>

      {/* Recommended Rotation Options Tabs */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
          Restorative Rotation Options:
        </label>
        <div className="grid grid-cols-3 gap-2">
          {rotations.map((rot, idx) => (
            <button
              key={rot.crop}
              type="button"
              onClick={() => setActiveRotationIdx(idx)}
              className={`p-2.5 rounded-xl border text-center transition cursor-pointer flex flex-col justify-center items-center min-h-[56px] ${
                activeRotationIdx === idx
                  ? 'bg-emerald-50/70 border-brand-leaf/40 text-brand-forest shadow-xs'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span className="text-[10px] font-black leading-tight block">{rot.crop}</span>
              <span className="text-[9px] font-bold text-brand-leaf mt-1">
                +₹{(rot.profit / 1000).toFixed(0)}k/Ac
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Rotation Benefits Summary */}
      <div className="bg-white border border-gray-150 p-4 rounded-xl space-y-4">
        <div className="flex items-start gap-2.5">
          <div className="p-1.5 bg-emerald-50 rounded-lg mt-0.5 text-brand-leaf">
            <Award size={16} />
          </div>
          <div>
            <h4 className="text-xs font-black text-brand-dark">
              Soil Recovery: Sowing {currentRotation.crop} Next
            </h4>
            <p className="text-[10px] text-gray-500 leading-relaxed font-medium mt-1">
              {currentRotation.benefits}
            </p>
          </div>
        </div>

        {/* Real-time soil metrics indicators */}
        <div className="space-y-2.5 pt-1.5 border-t border-gray-100">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-semibold text-gray-500">
              <span className="flex items-center gap-1">🌿 Nitrogen Recovery Index</span>
              <span className="font-bold text-brand-leaf font-mono">+{currentRotation.nRecovery}%</span>
            </div>
            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-200/50">
              <div 
                className="h-full bg-emerald-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${currentRotation.nRecovery}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-semibold text-gray-500">
              <span className="flex items-center gap-1">🍂 Organic Matter Carbon</span>
              <span className="font-bold text-amber-600 font-mono">+{currentRotation.organicMatter}%</span>
            </div>
            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-200/50">
              <div 
                className="h-full bg-amber-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${currentRotation.organicMatter}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-semibold text-gray-500">
              <span className="flex items-center gap-1">🛡️ Pathogen Breaking Rate</span>
              <span className="font-bold text-blue-600 font-mono">+{currentRotation.pestBreak}%</span>
            </div>
            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-200/50">
              <div 
                className="h-full bg-blue-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${currentRotation.pestBreak}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Financial & Yield Gain Card */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="p-3 border border-emerald-100 bg-emerald-50/20 rounded-xl flex flex-col justify-between">
          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">
            Yield Boost
          </span>
          <div className="mt-2.5">
            <span className="text-xl font-black text-brand-leaf tracking-tight block">
              +{yieldGain}%
            </span>
            <span className="text-[9px] text-gray-400 font-semibold block mt-0.5 leading-tight">
              continuous monoculture comparison
            </span>
          </div>
        </div>

        <div className="p-3 border border-emerald-100 bg-emerald-50/20 rounded-xl flex flex-col justify-between">
          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">
            Input Savings
          </span>
          <div className="mt-2.5">
            <span className="text-xl font-black text-brand-leaf tracking-tight block">
              ₹{estimatedInputSavings.toLocaleString('en-IN')}
            </span>
            <span className="text-[9px] text-gray-400 font-semibold block mt-0.5 leading-tight">
              saved per Acre in chemical fertilizers
            </span>
          </div>
        </div>
      </div>

      {/* Restoration Checklist Timeline */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block flex items-center gap-1">
          <Info size={13} className="text-brand-clay" /> Sowing Guide Timeline:
        </label>
        <div className="space-y-2 border-l-2 border-emerald-100/80 pl-3 ml-2">
          {TIMELINE_STEPS.map((step, idx) => (
            <div key={step.title} className="relative space-y-0.5">
              {/* Bullet Node */}
              <div className="absolute -left-[19.5px] top-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white shadow-xs" />
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.2 rounded-md font-mono">
                  {step.day}
                </span>
                <h5 className="text-[10px] font-black text-brand-dark leading-none">
                  {step.title}
                </h5>
              </div>
              <p className="text-[9px] text-gray-500 font-medium leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
