import { useEffect, useState } from 'react';
import { useLocalStorage } from './useLocalStorage';

// Pre-configured mock weather data for offline usage
const DEFAULT_WEATHER_DATA = {
  current: {
    temp: '32°C',
    condition: 'Mostly Sunny',
    humidity: '62%',
    wind: '12 km/h',
    soilMoisture: '45%',
    advisory: 'Optimal weather for fertilizer application. Soil moisture is moderate.'
  },
  forecast: [
    { day: 'Tue', temp: '32°C', condition: 'Sunny', rainChance: '5%', advisory: 'Good day for sowing' },
    { day: 'Wed', temp: '33°C', condition: 'Sunny', rainChance: '10%', advisory: 'Normal irrigation needed' },
    { day: 'Thu', temp: '30°C', condition: 'Cloudy', rainChance: '25%', advisory: 'Pesticide spraying recommended before rain' },
    { day: 'Fri', temp: '28°C', condition: 'Light Rain', rainChance: '70%', advisory: 'Postpone irrigation. Harvest rain water' },
    { day: 'Sat', temp: '29°C', condition: 'Thundershowers', rainChance: '85%', advisory: 'Ensure proper field drainage to avoid root rot' },
    { day: 'Sun', temp: '31°C', condition: 'Partly Cloudy', rainChance: '20%', advisory: 'Check soil moisture' },
    { day: 'Mon', temp: '32°C', condition: 'Sunny', rainChance: '5%', advisory: 'Irrigation recommended' }
  ]
};

// 2026 official agricultural Minimum Support Price (MSP) benchmarks (₹/Quintal)
const BASE_MSP_PRICES = {
  Wheat: 2275,
  Paddy: 2183,
  Tomato: 1500, // Mandi median rate
  Onion: 2750,  // Mandi median rate
  Cotton: 6620
};

// Regional price multiplier indices based on state logistics and volumes
const STATE_PRICE_MULTIPLIERS = {
  'Punjab': { Wheat: 0.97, Paddy: 0.98, Cotton: 0.96, Tomato: 1.05, Onion: 1.10 }, // Primary producer (lower baseline, high local volume)
  'Haryana': { Wheat: 0.98, Paddy: 0.98, Cotton: 0.97, Tomato: 1.04, Onion: 1.08 },
  'Uttar Pradesh': { Wheat: 0.99, Paddy: 0.99, Cotton: 1.00, Tomato: 1.00, Onion: 1.00 },
  'Maharashtra': { Wheat: 1.05, Paddy: 1.03, Cotton: 1.04, Tomato: 0.96, Onion: 0.92 }, // Major onion producer (Onion index lower, freight higher for wheat)
  'Rajasthan': { Wheat: 1.02, Paddy: 1.06, Cotton: 1.02, Tomato: 1.02, Onion: 1.04 },
  'Karnataka': { Wheat: 1.08, Paddy: 1.04, Cotton: 1.05, Tomato: 0.95, Onion: 0.97 }, // Major tomato zones
  'Telangana': { Wheat: 1.09, Paddy: 1.02, Cotton: 1.03, Tomato: 0.97, Onion: 1.02 },
  'Tamil Nadu': { Wheat: 1.12, Paddy: 1.05, Cotton: 1.06, Tomato: 0.96, Onion: 1.03 } // Remote cereal transport freight
};

// Generate customized jiggled pricing logs for charts based on state/district
const generateRegionalTrends = (crop, state = 'Maharashtra', district = 'Nagpur') => {
  const basePrice = BASE_MSP_PRICES[crop] || 2000;
  
  // Calculate regional multiplier
  const stateRates = STATE_PRICE_MULTIPLIERS[state] || { Wheat: 1.0, Paddy: 1.0, Cotton: 1.0, Tomato: 1.0, Onion: 1.0 };
  const multiplier = stateRates[crop] || 1.0;
  
  // District-specific jiggle based on letters hash
  const districtHash = district.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % 10;
  const districtJiggle = 1 + (districtHash - 5) / 100; // -5% to +5% variation

  const regionalBasePrice = Math.round(basePrice * multiplier * districtJiggle);

  const getPriceShift = (val, percentage) => Math.round(val * percentage);

  return {
    currentPrice: `₹${regionalBasePrice.toLocaleString('en-IN')}/Quintal`,
    trend: districtHash > 4 ? `▲ +${(2 + districtHash/2).toFixed(1)}% this week` : `▼ -${(1 + districtHash/3).toFixed(1)}% this week`,
    weekly: [
      { name: 'Mon', price: getPriceShift(regionalBasePrice, 0.95) },
      { name: 'Tue', price: getPriceShift(regionalBasePrice, 0.96) },
      { name: 'Wed', price: getPriceShift(regionalBasePrice, 0.975) },
      { name: 'Thu', price: getPriceShift(regionalBasePrice, 0.97) },
      { name: 'Fri', price: getPriceShift(regionalBasePrice, 0.985) },
      { name: 'Sat', price: getPriceShift(regionalBasePrice, 0.99) },
      { name: 'Sun', price: regionalBasePrice }
    ],
    monthly: [
      { name: 'Week 1', price: getPriceShift(regionalBasePrice, 0.92) },
      { name: 'Week 2', price: getPriceShift(regionalBasePrice, 0.94) },
      { name: 'Week 3', price: getPriceShift(regionalBasePrice, 0.96) },
      { name: 'Week 4', price: getPriceShift(regionalBasePrice, 0.98) },
      { name: 'Week 5', price: regionalBasePrice }
    ],
    yearly: [
      { name: 'Jan', price: getPriceShift(regionalBasePrice, 0.85) },
      { name: 'Feb', price: getPriceShift(regionalBasePrice, 0.86) },
      { name: 'Mar', price: getPriceShift(regionalBasePrice, 0.88) },
      { name: 'Apr', price: getPriceShift(regionalBasePrice, 0.90) },
      { name: 'May', price: getPriceShift(regionalBasePrice, 0.92) },
      { name: 'Jun', price: getPriceShift(regionalBasePrice, 0.93) },
      { name: 'Jul', price: getPriceShift(regionalBasePrice, 0.95) },
      { name: 'Aug', price: getPriceShift(regionalBasePrice, 0.96) },
      { name: 'Sep', price: getPriceShift(regionalBasePrice, 0.97) },
      { name: 'Oct', price: getPriceShift(regionalBasePrice, 0.98) },
      { name: 'Nov', price: getPriceShift(regionalBasePrice, 0.99) },
      { name: 'Dec', price: regionalBasePrice }
    ]
  };
};

const getDefaultMarketTrends = (state = 'Maharashtra', district = 'Nagpur') => {
  return {
    Wheat: generateRegionalTrends('Wheat', state, district),
    Paddy: generateRegionalTrends('Paddy', state, district),
    Tomato: generateRegionalTrends('Tomato', state, district),
    Onion: generateRegionalTrends('Onion', state, district),
    Cotton: generateRegionalTrends('Cotton', state, district)
  };
};

export function useDashboardData(farmProfile = null) {
  const state = farmProfile?.state || 'Maharashtra';
  const district = farmProfile?.district || 'Nagpur';

  const [weather, setWeather] = useLocalStorage('km_weather', DEFAULT_WEATHER_DATA);
  const [marketTrends, setMarketTrends] = useLocalStorage('km_market_v3', getDefaultMarketTrends(state, district));
  const [syncStatus, setSyncStatus] = useState('Regional Offline Simulator');
  const [lastSynced, setLastSynced] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  // Live fetching loop querying our custom Agmarknet proxy server endpoint /api/mandi
  useEffect(() => {
    let active = true;
    
    const fetchLivePrices = async () => {
      if (!navigator.onLine) {
        if (active) {
          setSyncStatus('Regional Offline Simulator');
        }
        return;
      }

      try {
        setSyncStatus('Syncing Live Agmarknet...');
        
        const crops = ['Wheat', 'Paddy', 'Tomato', 'Onion', 'Cotton'];
        const updatedTrends = { ...marketTrends };
        let successCount = 0;
        let scrapedAny = false;

        // Fetch prices for all 5 commodities in parallel from our local API proxy
        const promises = crops.map(async (crop) => {
          const res = await fetch(`/api/mandi?state=${encodeURIComponent(state)}&district=${encodeURIComponent(district)}&crop=${crop}`);
          if (!res.ok) throw new Error(`Failed to fetch crop ${crop}`);
          const data = await res.json();
          if (data) {
            updatedTrends[crop] = data;
            successCount++;
            if (data.scraped) scrapedAny = true;
          }
        });

        await Promise.all(promises);

        if (active && successCount > 0) {
          setMarketTrends(updatedTrends);
          setSyncStatus(scrapedAny ? 'Live Agmarknet Web Scraper' : 'Agmarknet API Synced');
          setLastSynced(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        }
      } catch (err) {
        console.warn("Agmarknet API Proxy fetching failed (using local benchmarks):", err);
        if (active) {
          setMarketTrends(getDefaultMarketTrends(state, district));
          setSyncStatus('Regional Offline Simulator (Proxy fallback)');
        }
      }
    };

    fetchLivePrices();

    return () => {
      active = false;
    };
  }, [state, district]);

  // Calculate recommended pump run duration based on farm profile inputs
  const getIrrigationRecommendation = () => {
    if (!farmProfile) {
      return { duration: '2.0 Hours', schedule: '6:00 AM - 8:00 AM', status: 'Ready' };
    }

    const { irrigationType, soilType } = farmProfile;
    
    // Check if rainfed
    if (irrigationType === 'Rainfed') {
      return { 
        duration: '0.0 Hours', 
        schedule: 'None', 
        status: 'Rainfed Mode (Natural watering suffices)' 
      };
    }

    let baseHours = 2.0;

    // Adjust by soil type
    if (soilType === 'Sandy Loam') {
      baseHours -= 0.5; // Requires frequent but short irrigation to avoid leaching
    } else if (soilType === 'Clay') {
      baseHours += 1.0; // Needs deep watering due to high retention
    } else if (soilType === 'Black Soil') {
      baseHours += 0.5; // High clay, high retention
    }

    // Adjust by irrigation type
    if (irrigationType === 'Drip') {
      baseHours *= 0.75; // Highly efficient
    } else if (irrigationType === 'Sprinkler') {
      baseHours *= 0.9;
    } else if (irrigationType === 'Flood') {
      baseHours *= 1.4; // High evaporation losses
    }

    const formattedDuration = `${baseHours.toFixed(1)} Hours`;
    const scheduleTime = irrigationType === 'Drip' ? '6:00 AM - 7:30 AM' : '5:30 AM - 8:00 AM';

    return {
      duration: formattedDuration,
      schedule: scheduleTime,
      status: `Recommended for ${soilType || 'Soil'} under ${irrigationType || 'Irrigation'} system`
    };
  };

  // Simulated weather updates
  const refreshWeatherData = () => {
    const nextCurrent = { ...weather.current };
    const currentTemp = parseInt(nextCurrent.temp);
    const newTemp = currentTemp + (Math.random() > 0.5 ? 1 : -1);
    nextCurrent.temp = `${newTemp}°C`;
    
    const currentMoisture = parseInt(nextCurrent.soilMoisture);
    const newMoisture = Math.max(10, Math.min(95, currentMoisture + (Math.random() > 0.5 ? 2 : -2)));
    nextCurrent.soilMoisture = `${newMoisture}%`;
    
    setWeather({
      ...weather,
      current: nextCurrent
    });
  };

  return {
    weather,
    marketTrends,
    irrigation: getIrrigationRecommendation(),
    refreshWeatherData,
    syncStatus,
    lastSynced
  };
}
