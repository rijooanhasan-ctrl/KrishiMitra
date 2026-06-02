import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Layers, ShieldCheck, HelpCircle, Search, ChevronDown, X, Check } from 'lucide-react';

// Comprehensive database of major Indian crops categorized by crop group
const INDIAN_CROPS = [
  // Grains & Cereals
  { name: 'Paddy (Rice)', category: 'Grains & Cereals' },
  { name: 'Wheat', category: 'Grains & Cereals' },
  { name: 'Maize (Corn)', category: 'Grains & Cereals' },
  { name: 'Bajra (Pearl Millet)', category: 'Grains & Cereals' },
  { name: 'Jowar (Sorghum)', category: 'Grains & Cereals' },
  { name: 'Ragi (Finger Millet)', category: 'Grains & Cereals' },
  { name: 'Barley', category: 'Grains & Cereals' },
  { name: 'Oats', category: 'Grains & Cereals' },
  
  // Pulses & Legumes
  { name: 'Chickpea (Chana)', category: 'Pulses & Legumes' },
  { name: 'Pigeon Pea (Tur / Arhar)', category: 'Pulses & Legumes' },
  { name: 'Green Gram (Moong)', category: 'Pulses & Legumes' },
  { name: 'Black Gram (Urad)', category: 'Pulses & Legumes' },
  { name: 'Lentils (Masoor)', category: 'Pulses & Legumes' },
  { name: 'Soybean', category: 'Pulses & Legumes' },
  { name: 'Peas', category: 'Pulses & Legumes' },
  { name: 'Kidney Beans (Rajma)', category: 'Pulses & Legumes' },

  // Vegetables
  { name: 'Tomato', category: 'Vegetables' },
  { name: 'Onion', category: 'Vegetables' },
  { name: 'Potato', category: 'Vegetables' },
  { name: 'Brinjal (Eggplant)', category: 'Vegetables' },
  { name: 'Okra (Lady Finger)', category: 'Vegetables' },
  { name: 'Cabbage', category: 'Vegetables' },
  { name: 'Cauliflower', category: 'Vegetables' },
  { name: 'Spinach', category: 'Vegetables' },
  { name: 'Garlic', category: 'Vegetables' },
  { name: 'Ginger', category: 'Vegetables' },
  { name: 'Chili', category: 'Vegetables' },
  { name: 'Carrot', category: 'Vegetables' },
  { name: 'Radish', category: 'Vegetables' },
  { name: 'Cucumber', category: 'Vegetables' },
  { name: 'Bitter Gourd (Karela)', category: 'Vegetables' },
  { name: 'Bottle Gourd (Lauki)', category: 'Vegetables' },

  // Fruits
  { name: 'Mango', category: 'Fruits' },
  { name: 'Banana', category: 'Fruits' },
  { name: 'Apple', category: 'Fruits' },
  { name: 'Orange', category: 'Fruits' },
  { name: 'Grape', category: 'Fruits' },
  { name: 'Pomegranate', category: 'Fruits' },
  { name: 'Papaya', category: 'Fruits' },
  { name: 'Guava', category: 'Fruits' },
  { name: 'Coconut', category: 'Fruits' },
  { name: 'Strawberry', category: 'Fruits' },
  { name: 'Watermelon', category: 'Fruits' },
  { name: 'Pineapple', category: 'Fruits' },

  // Commercial & Cash Crops
  { name: 'Cotton', category: 'Commercial & Cash Crops' },
  { name: 'Sugarcane', category: 'Commercial & Cash Crops' },
  { name: 'Tea', category: 'Commercial & Cash Crops' },
  { name: 'Coffee', category: 'Commercial & Cash Crops' },
  { name: 'Jute', category: 'Commercial & Cash Crops' },
  { name: 'Rubber', category: 'Commercial & Cash Crops' },

  // Oilseeds
  { name: 'Mustard', category: 'Oilseeds' },
  { name: 'Groundnut', category: 'Oilseeds' },
  { name: 'Sunflower', category: 'Oilseeds' },
  { name: 'Sesame', category: 'Oilseeds' },
  { name: 'Castor', category: 'Oilseeds' },

  // Spices & Herbs
  { name: 'Turmeric', category: 'Spices & Herbs' },
  { name: 'Cumin (Jeera)', category: 'Spices & Herbs' },
  { name: 'Coriander', category: 'Spices & Herbs' },
  { name: 'Cardamom', category: 'Spices & Herbs' },
  { name: 'Black Pepper', category: 'Spices & Herbs' },
  { name: 'Fennel (Saunf)', category: 'Spices & Herbs' },
  { name: 'Fenugreek (Methi)', category: 'Spices & Herbs' }
];

export function StepCropStatus({ formData, updateFormData, errors }) {
  const isGrowing = formData.isGrowingCrops ?? false;
  const selectedCrops = formData.crops || [];
  
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  // Close crop dropdown on outside click
  useEffect(() => {
    const clickHandler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', clickHandler);
    return () => document.removeEventListener('mousedown', clickHandler);
  }, []);

  const handleToggleCrop = (cropName) => {
    let nextCrops = [...selectedCrops];
    if (nextCrops.includes(cropName)) {
      nextCrops = nextCrops.filter(c => c !== cropName);
    } else {
      nextCrops.push(cropName);
    }
    updateFormData({ crops: nextCrops });
  };

  // Pre-configured custom agrarian advisory plan based on regional state and farm size
  const getPersonalizedYearlyPlan = () => {
    const state = formData.state || 'Maharashtra';
    const rawSize = parseFloat(formData.farmSize) || 1.5;
    const unit = formData.sizeUnit || 'Hectares';
    const sizeInHectares = unit === 'Acres' ? rawSize / 2.47 : rawSize;

    const plan = {
      title: 'Yearly Crop Rotation & Conservation Plan',
      stateHeading: `Personalized for ${state} (${sizeInHectares.toFixed(1)} Hectares)`,
      rotationSteps: [
        {
          season: 'Kharif Season (June - October)',
          crop: 'Paddy or Legumes (Pigeon Pea)',
          description: 'Leverages monsoon rains. Legumes fix atmospheric nitrogen, naturally rejuvenating soil minerals.'
        },
        {
          season: 'Rabi Season (November - March)',
          crop: 'Wheat or Mustard',
          description: 'Sow at low temperatures. Utilizes soil residual moisture, requiring less water volume.'
        },
        {
          season: 'Zaid/Summer Season (April - May)',
          crop: 'Green Gram (Moong) or Cover Grass',
          description: 'Fallow period crop that builds organic biomass and blocks soil erosion from harsh summer winds.'
        }
      ],
      practices: [
        'Practice Mulching with crop stubble to cut evaporation rates by 40%.',
        'Incorporate Drip irrigation layouts to conserve water reserves.',
        'Use organic Neem oil emulsion instead of heavy organophosphate chemical pesticides.'
      ]
    };

    return plan;
  };

  const plan = getPersonalizedYearlyPlan();

  // Filter crops based on search query
  const filteredCrops = INDIAN_CROPS.filter(crop =>
    crop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    crop.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group filtered crops by category for premium visual presentation
  const groupedCrops = filteredCrops.reduce((acc, crop) => {
    if (!acc[crop.category]) acc[crop.category] = [];
    acc[crop.category].push(crop);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-brand-forest">Step 3: Crop Status</h2>
        <p className="text-sm text-gray-600 mt-1">Specify what you are currently cultivating to set up active schedules and market tracking.</p>
      </div>

      <div className="space-y-5">
        {/* Growing Crops Checkbox Toggle */}
        <div 
          className={`p-4 rounded-lg border-2 cursor-pointer transition flex items-start gap-3 select-none ${
            isGrowing 
              ? 'border-brand-leaf bg-brand-lightgreen' 
              : 'border-gray-200 bg-white hover:border-brand-leaf'
          }`}
          onClick={() => updateFormData({ isGrowingCrops: !isGrowing })}
        >
          <input
            type="checkbox"
            id="isGrowing"
            className="w-6 h-6 rounded border-gray-300 text-brand-leaf focus:ring-brand-leaf mt-0.5 cursor-pointer"
            checked={isGrowing}
            onChange={() => {}} // Handled by outer click div
          />
          <div className="flex-1">
            <label htmlFor="isGrowing" className="block text-base font-bold text-brand-dark cursor-pointer">
              I am currently cultivating crops on my farm
            </label>
            <p className="text-xs text-gray-600 mt-0.5">Check this box if you have sown seeds and have an active crop season underway.</p>
          </div>
        </div>

        {/* Conditional Logic Forms */}
        {isGrowing ? (
          <div className="space-y-5 p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
            {/* Searchable Multi-Select Dropdown Container */}
            <div className="relative" ref={dropdownRef}>
              <label className="block text-sm font-semibold text-brand-dark mb-2">
                Which crops are you growing? <span className="text-red-500">*</span>
              </label>

              {/* Selected Crops Pills Box */}
              {selectedCrops.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {selectedCrops.map((crop) => (
                    <span 
                      key={crop} 
                      className="inline-flex items-center gap-1 bg-brand-lightgreen text-brand-leaf px-3 py-1 rounded-full text-xs font-bold border border-brand-leaf/20"
                    >
                      {crop}
                      <button 
                        type="button" 
                        onClick={() => handleToggleCrop(crop)}
                        className="p-0.5 hover:bg-brand-leaf/10 rounded-full text-brand-leaf cursor-pointer transition"
                      >
                        <X size={12} className="stroke-[2.5]" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Dropdown Toggle Trigger Button */}
              <button
                type="button"
                onClick={() => setIsOpen(prev => !prev)}
                className="w-full flex items-center justify-between min-h-[48px] px-4 py-3 rounded-lg border-2 border-gray-300 hover:border-brand-leaf bg-white text-left text-brand-dark cursor-pointer transition select-none active:scale-[0.99]"
              >
                <span className="text-sm font-medium text-gray-500">
                  {selectedCrops.length === 0 
                    ? '-- Select crops to add --' 
                    : `${selectedCrops.length} crop(s) selected`}
                </span>
                <ChevronDown size={18} className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl z-[9999] overflow-hidden flex flex-col max-h-80 animate-fade-in">
                  {/* Search Input Bar */}
                  <div className="p-3 border-b border-gray-150 flex items-center gap-2 bg-gray-50">
                    <Search size={16} className="text-gray-400 flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Search crops or category..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full text-xs text-brand-dark bg-transparent border-none outline-none focus:ring-0 p-0 font-bold"
                    />
                    {searchQuery && (
                      <button 
                        type="button" 
                        onClick={() => setSearchQuery('')}
                        className="text-gray-400 hover:text-brand-dark cursor-pointer p-0.5"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  {/* Crops Categorized Scroll Area */}
                  <div className="overflow-y-auto flex-grow divide-y divide-gray-100 max-h-60 scrollbar-thin">
                    {Object.keys(groupedCrops).length > 0 ? (
                      Object.entries(groupedCrops).map(([category, crops]) => (
                        <div key={category} className="p-2.5">
                          {/* Category Header Label */}
                          <span className="block text-[9px] font-black uppercase tracking-wider text-brand-leaf bg-brand-lightgreen/50 px-2 py-0.5 rounded-md w-max mb-1.5">
                            {category}
                          </span>
                          
                          {/* Crops list inside this category */}
                          <div className="grid grid-cols-1 gap-1">
                            {crops.map((crop) => {
                              const isChecked = selectedCrops.includes(crop.name);
                              return (
                                <button
                                  key={crop.name}
                                  type="button"
                                  onClick={() => handleToggleCrop(crop.name)}
                                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs font-bold cursor-pointer transition-colors duration-150 ${
                                    isChecked 
                                      ? 'bg-brand-lightgreen/70 text-brand-leaf' 
                                      : 'text-brand-dark hover:bg-gray-50'
                                  }`}
                                >
                                  <span>{crop.name}</span>
                                  {isChecked && <Check size={14} className="text-brand-leaf stroke-[3]" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))
                    ) : (
                      /* Fallback to let user add custom typed crop */
                      <div className="p-4 text-center">
                        <p className="text-xs text-gray-500 font-medium">No Indian crop matched "{searchQuery}"</p>
                        {searchQuery.trim().length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              const customCrop = searchQuery.trim();
                              if (!selectedCrops.includes(customCrop)) {
                                handleToggleCrop(customCrop);
                              }
                              setSearchQuery('');
                            }}
                            className="mt-2 text-xs font-black text-brand-leaf bg-brand-lightgreen hover:bg-brand-leaf/10 border border-brand-leaf/20 px-4 py-1.5 rounded-full cursor-pointer transition active:scale-95"
                          >
                            + Add Custom Crop: "{searchQuery.trim()}"
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {errors.crops && <p className="text-red-600 text-xs font-bold mt-1.5">{errors.crops}</p>}
            </div>

            {/* Planting Date Picker */}
            <div>
              <label htmlFor="plantingDate" className="block text-sm font-semibold text-brand-dark mb-2">
                Sowing/Planting Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5 pointer-events-none" />
                <input
                  id="plantingDate"
                  type="date"
                  className="w-full min-h-[48px] pl-12 pr-4 py-3 rounded-lg border-2 border-gray-300 text-brand-dark bg-white font-medium focus:outline-none focus:ring-2 focus:ring-brand-leaf transition"
                  value={formData.plantingDate || ''}
                  onChange={(e) => updateFormData({ plantingDate: e.target.value })}
                />
              </div>
            </div>

            {/* Fertilizer and Pesticide Input Fields */}
            <div>
              <label htmlFor="inputProducts" className="block text-sm font-semibold text-brand-dark mb-2">
                Fertilizers / Pesticides Type <span className="text-gray-500 font-normal text-xs">(Optional)</span>
              </label>
              <select
                id="inputProducts"
                className="w-full min-h-[48px] px-4 py-3 rounded-lg border-2 border-gray-300 text-brand-dark bg-white font-medium focus:outline-none focus:ring-2 focus:ring-brand-leaf transition"
                value={formData.inputProducts || ''}
                onChange={(e) => updateFormData({ inputProducts: e.target.value })}
              >
                <option value="">-- Select Fertilizer Type --</option>
                <option value="None">None (No Fertilizers Applied)</option>
                <option value="Organic">Organic (e.g. Cow Manure, Vermicompost, Neem Oil)</option>
                <option value="Inorganic">Inorganic / Chemical (e.g. Urea, NPK, Potash)</option>
                <option value="Both">Both Organic & Inorganic</option>
              </select>
              <p className="text-gray-500 text-xs mt-1.5">Helps our AI advisor recommend precise nutrient schedules.</p>
            </div>
          </div>
        ) : (
          /* "Yearly Farm Plan" Card for Farmers without current crops */
          <div className="border-2 border-brand-clay/30 bg-amber-50/50 rounded-xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center gap-3 border-b border-brand-clay/20 pb-3">
              <div className="p-2 bg-brand-clay text-white rounded-lg">
                <Layers className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-clay">{plan.title}</h3>
                <p className="text-xs text-brand-dark font-medium opacity-90">{plan.stateHeading}</p>
              </div>
            </div>

            <p className="text-sm text-brand-dark font-medium leading-relaxed">
              We recommend adopting a <strong>3-Crop Conservation Cycle</strong> to maximize soil organic matter and restore nutrient balances during this fallow period:
            </p>

            <div className="space-y-3 mt-4">
              {plan.rotationSteps.map((step, idx) => (
                <div key={idx} className="flex gap-3 text-sm">
                  <div className="flex flex-col items-center">
                    <span className="flex items-center justify-center h-6 w-6 rounded-full bg-brand-forest text-white text-xs font-bold">
                      {idx + 1}
                    </span>
                    {idx < plan.rotationSteps.length - 1 && <div className="w-0.5 bg-brand-forest/30 flex-1 my-1"></div>}
                  </div>
                  <div className="flex-1 pb-2">
                    <h4 className="font-bold text-brand-forest">{step.season}</h4>
                    <p className="text-brand-clay font-bold text-xs mt-0.5">Recommended Sowing: {step.crop}</p>
                    <p className="text-gray-600 text-xs mt-0.5">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-lg p-4 border border-brand-clay/20 mt-2">
              <h4 className="text-xs font-bold text-brand-dark uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
                <ShieldCheck className="h-4 w-4 text-brand-leaf stroke-[2.5]" /> Recommended Practices for Soil Recovery:
              </h4>
              <ul className="list-disc pl-4 space-y-1.5 text-xs text-gray-700">
                {plan.practices.map((practice, idx) => (
                  <li key={idx} className="leading-relaxed">{practice}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
