import React from 'react';
import { DollarSign, Landmark, TrendingUp, Sparkles, Layers, ArrowUpRight } from 'lucide-react';

export function YearlyAnalytics({ farmProfile }) {
  // Safe defaults if profile is incomplete
  const state = farmProfile?.state || 'Maharashtra';
  const rawSize = parseFloat(farmProfile?.farmSize) || 1.5;
  const unit = farmProfile?.sizeUnit || 'Hectares';
  const sizeInHectares = unit === 'Acres' ? rawSize / 2.47 : rawSize;
  const isGrowing = farmProfile?.isGrowingCrops ?? false;
  const crops = farmProfile?.crops || ['Wheat'];

  // Dynamically calculate metrics based on farm profile sizes and crops grown
  const getFinancialData = () => {
    const defaultData = {
      yield: '4.8 Tonnes',
      investment: {
        electricity: 3500,
        water: 4200,
        fertilizer: 8500,
        misc: 2500,
        total: 18700
      },
      profits: [
        { crop: 'Wheat', profit: 48000, margin: '62%' },
        { crop: 'Tomato', profit: 65000, margin: '74%' }
      ],
      mostProfitable: { crop: 'Tomato', margin: '74%' }
    };

    // Scale numbers dynamically based on farm size to keep mock values highly realistic!
    const multiplier = Math.max(0.5, sizeInHectares);
    const totalInvest = Math.round(15000 * multiplier);
    const elect = Math.round(totalInvest * 0.18);
    const water = Math.round(totalInvest * 0.22);
    const fert = Math.round(totalInvest * 0.45);
    const misc = totalInvest - (elect + water + fert);

    // Calculate crop yields & profits
    const yieldTonnes = (3.2 * multiplier).toFixed(1);
    
    const profitList = crops.map((crop, idx) => {
      // Set individual profit figures based on crop properties
      let baseProfit = 35000;
      let margin = '58%';
      if (crop === 'Tomato') {
        baseProfit = 55000;
        margin = '72%';
      } else if (crop === 'Onion') {
        baseProfit = 42000;
        margin = '65%';
      } else if (crop === 'Paddy') {
        baseProfit = 38000;
        margin = '60%';
      } else if (crop === 'Cotton') {
        baseProfit = 48000;
        margin = '68%';
      }
      
      const scaledProfit = Math.round(baseProfit * multiplier);
      return { crop, profit: scaledProfit, margin };
    });

    // Find the max profit crop
    let maxProfit = { crop: crops[0] || 'Wheat', margin: '58%' };
    let highestVal = 0;
    profitList.forEach(item => {
      if (item.profit > highestVal) {
        highestVal = item.profit;
        maxProfit = { crop: item.crop, margin: item.margin };
      }
    });

    return {
      yield: `${yieldTonnes} Tonnes`,
      investment: {
        electricity: elect,
        water,
        fertilizer: fert,
        misc,
        total: totalInvest
      },
      profits: profitList,
      mostProfitable: maxProfit
    };
  };

  const finance = getFinancialData();

  // Dynamic strategic text suggestions based on regional state and soil details
  const getStrategicSuggestions = () => {
    const suggestions = {
      'Maharashtra': 'Due to dry spells predicted in Vidarbha/Deccan next year, transition 30% of field area to high-yield Pigeon Pea (Tur). Utilize drip systems to cut active pump run times. Consider soil test indicators showing low nitrogen.',
      'Rajasthan': 'Extremely hot weather dictates sowing drought-resistant pearl millet (Bajra) in Kharif followed by Mustard in Rabi. Establish rainwater harvesting bunds around borders to store active runoff.',
      'Karnataka': 'Red clay retention is moderate. Implement green manuring (sowing Sunn hemp) prior to Rabi sowing to raise soil organic carbon. Intercrop tomato with marigold to repel root-knot nematodes.',
      'Telangana': 'High red soil clay content requires adding gypsum. Transition to cotton-groundnut rotation rather than continuous paddy to break soil nematode lifecycles and increase financial yields.',
      'Tamil Nadu': 'Cauvery delta silt is highly fertile. Keep paddy crops well drained in monsoon peak. Apply bio-fertilizers like Azospirillum to reduce active chemical nitrogen consumption by 25%.',
      'Punjab': 'Sandy loam soil requires intensive micro-irrigation. Shift away from excess urea inputs to avoid soil salinization. Practice conservation tillage to keep wheat stubble mulched.',
      'Uttar Pradesh': 'Gangetic silt has moderate organic balance. Ensure deep composting during summer land prep. Rotate heavy cereal crops with local lentils next winter.'
    };

    return suggestions[state] || 'Based on central agriculture records, practice deep plowing during summer. Incorporate organic manure (compost/vermicompost) at 5 tonnes per hectare to restore mineral texture.';
  };

  const adviceStr = getStrategicSuggestions();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-brand-forest">Yearly Analytics & Commercials</h2>
        <p className="text-sm text-gray-600 mt-1">
          Financial yield audits, input costs, and strategic advisory plans.
        </p>
      </div>

      {/* Financial Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Yield Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">
              Total Annual Yield
            </span>
            <span className="p-2 bg-brand-lightgreen text-brand-leaf rounded-lg">
              <Layers size={18} />
            </span>
          </div>
          <div className="mt-3.5">
            <span className="text-2xl font-black text-brand-dark tracking-tight block">
              {finance.yield}
            </span>
            <span className="text-[10px] text-brand-leaf font-bold mt-1 block">
              ★ Met 94% of seasonal target
            </span>
          </div>
        </div>

        {/* Investment Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">
              Total Input Investment
            </span>
            <span className="p-2 bg-amber-50 text-brand-clay rounded-lg">
              <Landmark size={18} />
            </span>
          </div>
          <div className="mt-3.5">
            <span className="text-2xl font-black text-brand-dark tracking-tight block">
              ₹{finance.investment.total.toLocaleString('en-IN')}
            </span>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-[10px] text-gray-500 font-medium">
              <span>⚡ Elect: ₹{finance.investment.electricity}</span>
              <span>💧 Water: ₹{finance.investment.water}</span>
              <span>🌱 Fert: ₹{finance.investment.fertilizer}</span>
            </div>
          </div>
        </div>

        {/* Profit Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">
              Net Seasonal Profit
            </span>
            <span className="p-2 bg-blue-50 text-brand-sky rounded-lg">
              <DollarSign size={18} />
            </span>
          </div>
          <div className="mt-3.5">
            <span className="text-2xl font-black text-brand-dark tracking-tight block">
              ₹{finance.profits.reduce((sum, item) => sum + item.profit, 0).toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-brand-sky font-bold mt-1 block flex items-center gap-0.5">
              <TrendingUp size={12} className="stroke-[2.5]" /> Positive yield margins recorded
            </span>
          </div>
        </div>
      </div>

      {/* Profits breakdown per crop */}
      {isGrowing && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-brand-forest uppercase tracking-wider mb-3.5">
            Crop-wise Profits Analysis
          </h3>
          <div className="space-y-3">
            {finance.profits.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3.5 bg-gray-50 rounded-lg border border-gray-150">
                <div>
                  <span className="font-bold text-brand-dark block">{item.crop}</span>
                  <span className="text-[10px] text-gray-500 font-medium">Return Margin: {item.margin}</span>
                </div>
                <div className="text-right">
                  <span className="font-black text-brand-leaf block">
                    +₹{item.profit.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] text-brand-leaf font-bold flex items-center gap-0.5 justify-end">
                    Profit <ArrowUpRight size={10} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Insight Engine Highlight Card */}
      <div className="border-2 border-brand-leaf/30 bg-brand-lightgreen/20 rounded-xl p-5 space-y-4 shadow-sm">
        <div className="flex items-center gap-3 border-b border-brand-leaf/25 pb-3">
          <div className="p-2 bg-brand-forest text-white rounded-lg">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-black text-brand-forest">Yield Strategy Insight Engine</h3>
            <p className="text-xs text-gray-500 font-semibold">Localized data-driven agrarian forecasting</p>
          </div>
        </div>

        {/* Most Profitable Crop highlight */}
        {isGrowing && (
          <div className="bg-white p-3.5 rounded-lg border border-brand-leaf/20 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-wider block">
                Most Profitable Crop
              </span>
              <span className="text-lg font-black text-brand-forest mt-0.5 block">
                {finance.mostProfitable.crop}
              </span>
            </div>
            <div className="text-right bg-brand-lightgreen px-3 py-1.5 rounded-lg border border-brand-leaf/20">
              <span className="text-xs text-brand-leaf font-black block">
                ★ {finance.mostProfitable.margin} Margin
              </span>
            </div>
          </div>
        )}

        {/* Dynamic Advisory Suggestions */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-brand-dark uppercase tracking-wider block">
            Strategic Suggestions for Next Year:
          </span>
          <p className="text-xs text-gray-700 leading-relaxed font-medium bg-white p-3.5 border border-brand-leaf/10 rounded-lg">
            {adviceStr}
          </p>
        </div>
      </div>
    </div>
  );
}
