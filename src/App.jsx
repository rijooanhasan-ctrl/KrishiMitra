import React, { useState, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useDashboardData } from './hooks/useDashboardData';
import { useCropHealth } from './hooks/useCropHealth';
import { useAIAssistant } from './hooks/useAIAssistant';
import { useGovtSchemes } from './hooks/useGovtSchemes';

// Components imports
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { WeatherWidget } from './components/dashboard/WeatherWidget';
import { MarketTrends } from './components/dashboard/MarketTrends';
import { IrrigationTimer } from './components/dashboard/IrrigationTimer';
import { YearlyAnalytics } from './components/analytics/YearlyAnalytics';
import { AIAssistant } from './components/ai/AIAssistant';
import { CropDiseaseDetector } from './components/ai/CropDiseaseDetector';
import { GovtSchemesEngine } from './components/ai/GovtSchemesEngine';
import { LanguageSelector } from './components/common/LanguageSelector';

// Icons
import {
  LayoutDashboard,
  TrendingUp,
  Bot,
  Award,
  Activity,
  User,
  Wifi,
  LogOut,
  RefreshCw,
  Menu,
  X
} from 'lucide-react';

export function App() {
  const [profile, setProfile] = useLocalStorage('km_profile', null);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'schemes', 'detector', 'ai', 'profile'
  const [toast, setToast] = useState({ show: false, message: '', timestamp: '' });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'detector', label: 'AI Scan', icon: Activity },
    { id: 'schemes', label: 'Schemes', icon: Award },
    { id: 'ai', label: 'Chat AI', icon: Bot },
    { id: 'profile', label: 'Settings', icon: User }
  ];

  const renderNavButton = (item, isMobile = false) => {
    const IconComponent = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer text-left min-h-[48px] ${
          isActive
            ? 'bg-brand-cream text-brand-forest font-extrabold shadow-md border-l-4 border-brand-leaf'
            : 'text-white/80 hover:text-white hover:bg-white/10'
        }`}
        onClick={() => {
          setActiveTab(item.id);
          if (isMobile) {
            setIsMobileMenuOpen(false);
          }
        }}
      >
        <IconComponent size={20} className={isActive ? 'stroke-[2.5]' : 'stroke-[1.5]'} />
        <span className="text-sm font-semibold tracking-wide">{item.label}</span>
      </button>
    );
  };


  // Custom Hooks integration passing in profile details
  const { weather, marketTrends, irrigation, refreshWeatherData, syncStatus, lastSynced } = useDashboardData(profile);
  const cropHealth = useCropHealth();
  const aiAssistant = useAIAssistant(profile);
  const govtSchemes = useGovtSchemes(profile);

  // Active listener for offline database save event triggers
  useEffect(() => {
    const handleOfflineSave = (e) => {
      setToast({
        show: true,
        message: e.detail.message || 'Saved locally',
        timestamp: e.detail.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    };

    window.addEventListener('offline-data-saved', handleOfflineSave);

    // Attempt standard PWA Service Worker bootstrap on mount
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.warn("ServiceWorker registration skipped (standard development environment):", err);
      });
    }

    return () => window.removeEventListener('offline-data-saved', handleOfflineSave);
  }, []);

  // Clear visual Toast overlay after latency
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast((prev) => ({ ...prev, show: false }));
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  const handleOnboardingComplete = (formData) => {
    setProfile({
      ...formData,
      isCompleted: true
    });
    setActiveTab('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetProfile = () => {
    if (window.confirm("Are you sure you want to clear all offline cached data and restart onboarding?")) {
      window.localStorage.removeItem('km_profile');
      window.localStorage.removeItem('km_land_photo');
      window.localStorage.removeItem('km_scan_history');
      window.localStorage.removeItem('km_ai_messages');

      setProfile(null);
      setActiveTab('dashboard');
      window.location.reload();
    }
  };

  const handleUpdateLandPhoto = (base64DataUrl, fileName) => {
    cropHealth.setLandPhoto(base64DataUrl);

    // Automatically trigger visual offline AI diagnostics scan!
    const cropName = fileName || (profile?.crops?.[0] ? `${profile.crops[0]}.jpg` : 'crop.jpg');
    cropHealth.diagnoseCropDisease(cropName, base64DataUrl);
  };

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            {/* Upper Widgets row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <WeatherWidget weatherData={weather} onRefresh={refreshWeatherData} />
              <IrrigationTimer irrigationData={irrigation} />
            </div>

            {/* Lower Widgets row - Market Trends stretched to full-width for spacious charts */}
            <div className="w-full">
              <MarketTrends
                marketTrendsData={marketTrends}
                defaultCrop={profile?.crops?.[0] || 'Wheat'}
                syncStatus={syncStatus}
                lastSynced={lastSynced}
              />
            </div>
          </div>
        );
      case 'analytics':
        return <YearlyAnalytics farmProfile={profile} />;
      case 'schemes':
        return <GovtSchemesEngine govtSchemesHook={govtSchemes} farmProfile={profile} />;
      case 'detector':
        return <CropDiseaseDetector cropHealthHook={cropHealth} />;
      case 'ai':
        return <AIAssistant aiAssistantHook={aiAssistant} />;
      case 'profile':
        return (
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-6 max-w-md mx-auto">
            <div>
              <h2 className="text-xl font-bold text-brand-forest">Farmer Profile Settings</h2>
              <p className="text-sm text-gray-500 mt-1">Manage local sensor profiles and offline indices.</p>
            </div>

            <div className="space-y-4 border-b border-gray-100 pb-5">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-gray-50 p-3 rounded-lg border">
                  <span className="text-gray-500 font-semibold block">Full Name:</span>
                  <span className="font-extrabold text-brand-dark">{profile?.name}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border">
                  <span className="text-gray-500 font-semibold block">Mobile No:</span>
                  <span className="font-extrabold text-brand-dark font-mono">+91 {profile?.phone}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border col-span-2">
                  <span className="text-gray-500 font-semibold block">Location Geography:</span>
                  <span className="font-extrabold text-brand-dark">
                    {profile?.district}, {profile?.state}
                  </span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border">
                  <span className="text-gray-500 font-semibold block">Cultivation Size:</span>
                  <span className="font-extrabold text-brand-forest">
                    {profile?.farmSize} {profile?.sizeUnit}
                  </span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border">
                  <span className="text-gray-500 font-semibold block">Soil Condition:</span>
                  <span className="font-extrabold text-brand-clay">{profile?.soilType || 'Unscanned'}</span>
                </div>
              </div>
            </div>

            {/* Storage reset controls */}
            <div className="space-y-3">
              <button
                type="button"
                className="w-full flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 bg-red-50 hover:bg-red-100 active:scale-95 text-red-600 border border-red-200 font-bold rounded-lg transition"
                onClick={handleResetProfile}
              >
                <LogOut size={16} />
                Reset Application & Clear Cache
              </button>
              <p className="text-[10px] text-gray-500 text-center leading-relaxed">
                Warning: Resetting will purge all offline diagnostic scans, land photos, and matching benefits configurations.
              </p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-brand-cream text-brand-dark font-sans flex flex-col md:flex-row antialiased">
      {/* Floating Offline Toast Feedback alerts */}
      {toast.show && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-brand-forest text-white px-4 py-2.5 rounded-full shadow-lg border border-brand-leaf/30 text-xs font-bold flex items-center gap-2 animate-bounce">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-lightgreen opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-lightgreen"></span>
          </span>
          {toast.message} <span className="opacity-60 text-[10px] font-mono">({toast.timestamp})</span>
        </div>
      )}

      {/* Desktop permanent side navigation rail */}
      {profile?.isCompleted && (
        <aside className="hidden md:flex md:w-64 flex-col bg-brand-forest text-white h-screen sticky top-0 z-40 border-r border-brand-leaf/20 shadow-xl flex-shrink-0">
          {/* Logo Branding */}
          <div className="p-6 border-b border-brand-leaf/20 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border-2 border-brand-lightgreen/40 shadow-inner hover:scale-105 transition-transform duration-200">
              <img src="/logo.jpg" alt="KrishiMitra Logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight text-white">KrishiMitra</h2>
            </div>
          </div>

          {/* Navigation Links list */}
          <nav className="flex-grow p-4 space-y-2 overflow-y-auto scrollbar-thin">
            {navigationItems.map((item) => renderNavButton(item, false))}
          </nav>

          {/* Sticky Sidebar Footer */}
          <div className="p-4 border-t border-brand-leaf/20 bg-black/10 space-y-4">
            {/* User details shortcut profile drawer link */}
            <div 
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-all duration-200 cursor-pointer border border-transparent hover:border-white/5 active:scale-95"
              onClick={() => setActiveTab('profile')}
            >
              <div className="w-10 h-10 rounded-full bg-brand-cream text-brand-forest flex items-center justify-center font-black text-sm border border-brand-leaf/20 shadow-sm flex-shrink-0">
                {profile?.name ? profile.name.charAt(0).toUpperCase() : 'F'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-white truncate">{profile?.name || 'Farmer'}</p>
                <p className="text-[10px] text-brand-lightgreen truncate font-medium">{profile?.district}, {profile?.state}</p>
              </div>
            </div>

            {/* Language Selector */}
            <LanguageSelector />

            {/* Offline persistence ready signal */}
            <div className="flex items-center gap-2 bg-white/10 px-3.5 py-2.5 rounded-xl border border-white/5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-lightgreen opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-lightgreen"></span>
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider text-brand-lightgreen flex items-center gap-1.5">
                <Wifi size={11} className="stroke-[2.5]" /> Offline Ready
              </span>
            </div>
          </div>
        </aside>
      )}

      {/* Mobile drawer side panel overlay */}
      {profile?.isCompleted && (
        <>
          {/* Backdrop layer */}
          {isMobileMenuOpen && (
            <div 
              className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity duration-300 md:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}

          {/* Drawer container panel */}
          <aside 
            className={`fixed inset-y-0 left-0 w-72 bg-brand-forest text-white z-50 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out md:hidden ${
              isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-brand-leaf/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 border border-brand-lightgreen/30 shadow-inner">
                  <img src="/logo.jpg" alt="KrishiMitra Logo" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h2 className="text-base font-black tracking-tight text-white">KrishiMitra</h2>
                </div>
              </div>
              
              {/* Close Button icon trigger */}
              <button 
                type="button"
                className="p-2 rounded-xl hover:bg-white/10 text-white/80 active:scale-95 transition"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            {/* Links list */}
            <nav className="flex-grow p-4 space-y-2 overflow-y-auto scrollbar-thin">
              {navigationItems.map((item) => renderNavButton(item, true))}
            </nav>

            {/* Bottom Drawer Footer */}
            <div className="p-4 border-t border-brand-leaf/20 bg-black/10 space-y-4">
              {/* User settings quick jump */}
              <div 
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-all duration-200 cursor-pointer border border-transparent hover:border-white/5 active:scale-95"
                onClick={() => {
                  setActiveTab('profile');
                  setIsMobileMenuOpen(false);
                }}
              >
                <div className="w-10 h-10 rounded-full bg-brand-cream text-brand-forest flex items-center justify-center font-black text-sm border border-brand-leaf/20 shadow-sm flex-shrink-0">
                  {profile?.name ? profile.name.charAt(0).toUpperCase() : 'F'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-black text-white truncate">{profile?.name || 'Farmer'}</p>
                  <p className="text-[10px] text-brand-lightgreen truncate font-medium">{profile?.district}, {profile?.state}</p>
                </div>
              </div>

              {/* Language Selector */}
              <LanguageSelector />

              {/* Status Signal offline badge */}
              <div className="flex items-center gap-2 bg-white/10 px-3.5 py-2.5 rounded-xl border border-white/5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-lightgreen opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-lightgreen"></span>
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider text-brand-lightgreen flex items-center gap-1.5">
                  <Wifi size={11} className="stroke-[2.5]" /> Offline Ready
                </span>
              </div>
            </div>
          </aside>
        </>
      )}

      {/* Main viewport grid partition */}
      <div className="flex-grow flex flex-col min-w-0 min-h-screen">
        {/* Mobile top header (Visible on mobile, hides on desktop `md`) */}
        <header className={`bg-brand-forest text-white border-b border-brand-leaf/25 shadow-md px-4 py-3.5 sticky top-0 z-30 ${profile?.isCompleted ? 'md:hidden' : ''}`}>
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            {/* Hamburger trigger menu button and brand */}
            <div className="flex items-center gap-3">
              {profile?.isCompleted && (
                <button
                  type="button"
                  className="p-2 -ml-2 rounded-xl hover:bg-white/10 active:scale-95 transition md:hidden text-white"
                  onClick={() => setIsMobileMenuOpen(true)}
                >
                  <Menu size={22} />
                </button>
              )}
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border border-brand-lightgreen/30 shadow-inner animate-pulse">
                  <img src="/logo.jpg" alt="KrishiMitra Logo" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h1 className="text-lg font-black tracking-tight">KrishiMitra</h1>
                </div>
              </div>
            </div>

            {/* Header Actions: Language Selector & Telemetry Status */}
            <div className="flex items-center gap-2.5">
              <div className="w-28 sm:w-32">
                <LanguageSelector compact={true} position="down" />
              </div>
              
              <div className="hidden sm:flex items-center gap-1.5 bg-white/10 px-3 py-2.5 rounded-xl border border-white/5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-lightgreen opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-lightgreen"></span>
                </span>
                <span className="text-[10px] font-black uppercase text-brand-lightgreen flex items-center gap-1.5">
                  <Wifi size={10} className="stroke-[2.5]" /> Offline Ready
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Content canvas layout: clean bottom paddings without huge footers */}
        <main className="flex-grow max-w-6xl w-full mx-auto p-4 md:py-6 relative z-10 pb-8">
          {profile?.isCompleted ? (
            renderActiveTabContent()
          ) : (
            <OnboardingFlow onComplete={handleOnboardingComplete} initialData={profile || {}} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
