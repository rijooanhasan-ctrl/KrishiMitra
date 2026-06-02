import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown, AlertCircle, Sparkles, Calendar } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-brand-forest border border-brand-leaf/30 p-3.5 rounded-xl shadow-xl text-white space-y-1">
        <p className="text-[10px] font-black uppercase tracking-wider text-brand-lightgreen">
          {label} Forecast
        </p>
        <div className="flex items-baseline gap-1.5 pt-0.5">
          <span className="text-[11px] font-semibold text-gray-300">Predicted Price:</span>
          <span className="text-sm font-black text-white">
            ₹{payload[0].value.toLocaleString('en-IN')}/Quintal
          </span>
        </div>
      </div>
    );
  }
  return null;
};

export function MarketTrends({ marketTrendsData, defaultCrop = 'Wheat', syncStatus = 'Regional Offline Simulator', lastSynced = '' }) {
  const [selectedCrop, setSelectedCrop] = useState(defaultCrop || 'Wheat');
  const [timeline, setTimeline] = useState('weekly'); // 'weekly', 'monthly', 'yearly'

  const cropKeys = Object.keys(marketTrendsData);
  const activeCropData = marketTrendsData[selectedCrop] || marketTrendsData['Wheat'];
  
  // Choose the dataset based on selected timeline
  const chartData = activeCropData[timeline] || activeCropData.weekly;

  const isPositive = !activeCropData.trend.includes('-');

  const getPriceRecommendation = () => {
    const trendText = activeCropData.trend.toLowerCase();
    if (trendText.includes('+') && parseFloat(trendText.replace(/\D/g, '')) > 5) {
      return {
        text: 'AI Strategy: Sell in Stages',
        desc: 'Market indicators predict strong upward movement. Sell 40% of stock to secure immediate operational margins and hold the rest.',
        color: 'text-brand-leaf bg-brand-lightgreen/40 border-brand-leaf/25'
      };
    } else if (trendText.includes('-')) {
      return {
        text: 'AI Strategy: Store & Hold',
        desc: 'Short-term local mandi arrivals are predicted to surge, temporarily deflating prices. Store yield in rural hermetic bags to sell later.',
        color: 'text-brand-clay bg-amber-50/50 border-brand-clay/20'
      };
    } else {
      return {
        text: 'AI Strategy: Stagger Sales',
        desc: 'Prices are projected to remain highly stable. Offload in monthly tranches to maintain excellent liquidity.',
        color: 'text-brand-sky bg-blue-50/50 border-blue-200'
      };
    }
  };

  const advice = getPriceRecommendation();

  // Dynamically isolate the best selling point (the peak price in the current dataset)
  const bestSellPoint = chartData.reduce((max, point) => point.price > max.price ? point : max, chartData[0]);

  const getSellingAdvice = () => {
    if (timeline === 'weekly') {
      return {
        title: `Best Day to Sell Next Week: ${bestSellPoint.name}`,
        desc: `AI-engineered mandi logs predict price peaks will hit ₹${bestSellPoint.price.toLocaleString('en-IN')}/Quintal on ${bestSellPoint.name}. Plan harvest transport to arrive early that morning for maximum profit.`,
        badgeText: 'Mandi Supply Dip'
      };
    } else if (timeline === 'monthly') {
      return {
        title: `Best Week to Sell Next Month: ${bestSellPoint.name}`,
        desc: `Predictive models suggest reduced arrival volumes in your state will boost prices to ₹${bestSellPoint.price.toLocaleString('en-IN')}/Quintal in ${bestSellPoint.name}. Stagger cutting schedules accordingly.`,
        badgeText: 'Seasonal Supply Peak'
      };
    } else {
      return {
        title: `Best Month to Sell Next Year: ${bestSellPoint.name}`,
        desc: `Macro agrarian indexes project strong seasonal peaks of ₹${bestSellPoint.price.toLocaleString('en-IN')}/Quintal during ${bestSellPoint.name}. Hold bulk grains in community warehouses for this peak.`,
        badgeText: 'Off-Season Premium'
      };
    }
  };

  const sellAdvice = getSellingAdvice();
  const isLive = syncStatus.includes('Live') || syncStatus.includes('Synced');

  return (
    <div className="bg-brand-cardBg border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
      {/* Header & Crop Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-brand-forest text-base flex items-center gap-1.5">
              <Sparkles size={16} className="text-brand-clay fill-brand-clay animate-pulse" />
              AI Price Forecast & Peak Predictor
            </h3>
            
            {/* Real-time Status Badge */}
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${
              isLive
                ? 'bg-brand-lightgreen text-brand-leaf border border-brand-leaf/20'
                : 'bg-amber-50 text-brand-clay border border-brand-clay/15'
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${
                isLive ? 'bg-brand-leaf animate-pulse' : 'bg-brand-clay'
              }`}></span>
              {isLive ? 'Live API Feed' : 'Predictive Engine'}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            AI-Engineered Forecasts | {syncStatus} {lastSynced && `| Updated ${lastSynced}`}
          </p>
        </div>

        {/* Crop Select Dropdown */}
        <select
          className="min-h-[44px] px-3.5 py-2 border-2 border-gray-300 rounded-lg text-xs font-bold text-brand-dark bg-white focus:ring-brand-leaf focus:border-brand-leaf"
          value={selectedCrop}
          onChange={(e) => setSelectedCrop(e.target.value)}
        >
          {cropKeys.map((crop) => (
            <option key={crop} value={crop}>
              {crop} Forecast
            </option>
          ))}
        </select>
      </div>

      {/* Timeline Nav Filters */}
      <div className="flex gap-2">
        {['weekly', 'monthly'].map((t) => {
          let label = 'Weekly Forecast';
          if (t === 'monthly') label = 'Monthly Forecast';
          
          return (
            <button
              key={t}
              type="button"
              className={`flex-1 min-h-[38px] px-2 py-1.5 rounded-lg border-2 text-xs font-bold transition ${
                timeline === t
                  ? 'bg-brand-forest text-white border-brand-forest'
                  : 'bg-white text-brand-dark border-gray-300 hover:border-brand-forest'
              }`}
              onClick={() => setTimeline(t)}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Recharts Graphical Forecasts */}
      <div className="h-48 w-full border border-gray-150 rounded-xl p-2.5 bg-white flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis
              dataKey="name"
              stroke="#94a3b8"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              interval={0}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              domain={['auto', 'auto']}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="price"
              stroke={isPositive ? '#15803d' : '#dc2626'}
              strokeWidth={3}
              dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* AI Selling Peak Advisor Card */}
      <div className="p-4 border border-brand-leaf/20 bg-brand-lightgreen/20 rounded-xl space-y-2.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-leaf/25 pb-2">
          <span className="text-[10px] font-black text-brand-forest uppercase tracking-wider block">
            AI Selling Strategy Engine
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-brand-forest text-white">
            {sellAdvice.badgeText}
          </span>
        </div>
        <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-black text-brand-forest flex items-center gap-1.5">
              <Calendar size={14} className="text-brand-clay fill-brand-clay" />
              {sellAdvice.title}
            </h4>
            <p className="text-xs text-gray-700 mt-1 leading-relaxed font-semibold">
              {sellAdvice.desc}
            </p>
          </div>
          <div className="flex-shrink-0 text-center bg-white border border-brand-leaf/20 p-3 rounded-xl shadow-sm min-w-[120px]">
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Peak Target</span>
            <span className="text-lg font-black text-brand-leaf block mt-0.5">
              ₹{bestSellPoint.price.toLocaleString('en-IN')}
            </span>
            <span className="text-[8px] font-medium text-gray-400 block mt-0.5">per Quintal</span>
          </div>
        </div>
      </div>

      {/* Dynamic pricing recommendation alert */}
      <div className={`p-3.5 border-l-4 rounded-r-lg ${advice.color}`}>
        <h4 className="text-xs font-black uppercase tracking-wide flex items-center gap-1.5">
          <AlertCircle size={14} className="stroke-[2.5]" />
          {advice.text}
        </h4>
        <p className="text-xs mt-1 leading-relaxed opacity-95">
          {advice.desc}
        </p>
      </div>
    </div>
  );
}
