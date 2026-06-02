import React from 'react';
import { Sun, Cloud, CloudRain, CloudLightning, Wind, Droplets, Thermometer, RefreshCw } from 'lucide-react';

export function WeatherWidget({ weatherData, onRefresh }) {
  const current = weatherData.current;
  const forecast = weatherData.forecast;

  const getWeatherIcon = (condition, size = 24) => {
    const cond = condition.toLowerCase();
    if (cond.includes('thunder') || cond.includes('storm')) {
      return <CloudLightning size={size} className="text-yellow-500 animate-pulse" />;
    } else if (cond.includes('rain') || cond.includes('shower')) {
      return <CloudRain size={size} className="text-brand-sky" />;
    } else if (cond.includes('cloud')) {
      return <Cloud size={size} className="text-gray-400" />;
    } else {
      return <Sun size={size} className="text-amber-500 animate-spin" style={{ animationDuration: '40s' }} />;
    }
  };

  return (
    <div className="bg-brand-cardBg border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
      {/* Weather Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-brand-forest text-base">Weather & Sowing Forecast</h3>
          <p className="text-xs text-gray-500">Instant offline updates from local sensors</p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="p-2 text-brand-leaf hover:bg-brand-lightgreen rounded-full transition active:rotate-180 duration-300"
          title="Refresh meteorological sensor data"
        >
          <RefreshCw className="h-5 w-5" />
        </button>
      </div>

      {/* Main Temp Card */}
      <div className="grid grid-cols-2 gap-4 bg-brand-lightgreen/40 p-4 rounded-xl border border-brand-leaf/10">
        <div className="flex items-center gap-3">
          {getWeatherIcon(current.condition, 40)}
          <div>
            <span className="text-3xl font-black text-brand-dark block tracking-tight">
              {current.temp}
            </span>
            <span className="text-xs font-bold text-brand-forest">
              {current.condition}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs border-l border-brand-leaf/10 pl-3">
          <div className="flex flex-col">
            <span className="text-gray-500 flex items-center gap-1 font-semibold">
              <Droplets size={12} className="text-brand-sky" /> Humidity
            </span>
            <span className="font-bold text-brand-dark">{current.humidity}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-gray-500 flex items-center gap-1 font-semibold">
              <Wind size={12} className="text-brand-leaf" /> Wind
            </span>
            <span className="font-bold text-brand-dark">{current.wind}</span>
          </div>
          <div className="flex flex-col col-span-2 mt-1">
            <span className="text-gray-500 flex items-center gap-1 font-semibold">
              <Thermometer size={12} className="text-brand-clay" /> Soil Moisture
            </span>
            <span className="font-bold text-brand-leaf">{current.soilMoisture}</span>
          </div>
        </div>
      </div>

      {/* Expert Agrarian Advisory Box */}
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
        <h4 className="text-xs font-black text-brand-clay uppercase tracking-wider mb-1">
          Agronomy Weather Advisory:
        </h4>
        <p className="text-xs text-brand-dark font-medium leading-relaxed">
          {current.advisory}
        </p>
      </div>

      {/* 7-Day Forecast Scroll List */}
      <div>
        <h4 className="text-xs font-bold text-brand-dark uppercase tracking-wider mb-2.5">
          7-Day Agricultural Forecast
        </h4>
        <div className="flex gap-2.5 overflow-x-auto pb-1.5 scrollbar-thin">
          {forecast.map((dayForecast, idx) => (
            <div
              key={idx}
              className="flex-shrink-0 w-20 flex flex-col items-center bg-gray-50 border border-gray-150 rounded-lg p-2.5 hover:border-brand-leaf/40 transition"
            >
              <span className="text-xs font-bold text-gray-500">{dayForecast.day}</span>
              <div className="my-1.5">{getWeatherIcon(dayForecast.condition, 20)}</div>
              <span className="text-xs font-extrabold text-brand-dark">{dayForecast.temp}</span>
              <span className="text-[9px] font-bold text-brand-sky mt-0.5">
                ☔ {dayForecast.rainChance}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
