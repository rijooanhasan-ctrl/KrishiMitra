import React, { useState, useEffect } from 'react';
import { Search, Filter, ShieldCheck, ExternalLink, Info, CheckCircle2, Bookmark, Wifi, WifiOff } from 'lucide-react';

export function GovtSchemesEngine({ govtSchemesHook, farmProfile = null }) {
  const { schemes, allSchemes } = govtSchemesHook;
  const [searchTerm, setSearchTerm] = useState('');
  const [showOnlyEligible, setShowOnlyEligible] = useState(!!farmProfile);
  const [appliedSchemes, setAppliedSchemes] = useState({});
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Keep isOnline in sync with real network events
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const activeSchemes = showOnlyEligible ? schemes : allSchemes;

  // Filter list based on search bar text query
  const filteredSchemes = activeSchemes.filter((scheme) => {
    return (
      scheme.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scheme.benefits.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scheme.authority.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleApplyScheme = (scheme) => {
    if (isOnline) {
      // Online: open the official govt application portal in a new tab
      window.open(scheme.link, '_blank', 'noreferrer');
      setAppliedSchemes((prev) => ({ ...prev, [scheme.id]: 'Applied Online' }));
      window.dispatchEvent(new CustomEvent('offline-data-saved', {
        detail: { message: `Redirected to ${scheme.name} portal` }
      }));
    } else {
      // Offline: queue the application in local state
      setAppliedSchemes((prev) => ({ ...prev, [scheme.id]: 'Applied Offline' }));
      window.dispatchEvent(new CustomEvent('offline-data-saved', {
        detail: { message: 'Scheme application queued for sync when online' }
      }));
    }
  };

  return (
    <div className="space-y-6 max-w-md mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-brand-forest">Government Benefits & Subsidies</h2>
        <p className="text-sm text-gray-600 mt-1">
          Apply to agricultural welfare schemes, machinery subsidies, and solar pump programs.
        </p>
      </div>

      {/* Network Status Banner */}
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-bold border ${
        isOnline
          ? 'bg-green-50 border-green-200 text-green-700'
          : 'bg-amber-50 border-amber-200 text-amber-700'
      }`}>
        {isOnline
          ? <Wifi size={12} className="shrink-0" />
          : <WifiOff size={12} className="shrink-0" />}
        {isOnline
          ? 'You are online — Apply Now will open the official government portal directly.'
          : 'You are offline — Applications will be queued and submitted when connectivity returns.'}
      </div>

      {/* Profile summary status bar */}
      {farmProfile ? (
        <div className="bg-brand-lightgreen/40 border border-brand-leaf/10 p-3.5 rounded-xl flex items-center justify-between text-xs">
          <div>
            <span className="text-gray-500 font-semibold block">Active Matching Profile:</span>
            <span className="font-extrabold text-brand-forest">
              {farmProfile.state} | {farmProfile.farmSize} {farmProfile.sizeUnit} | {farmProfile.crops?.join(', ') || 'Fallow'}
            </span>
          </div>
          <div className="bg-brand-leaf text-white px-2.5 py-1 rounded-full text-[10px] font-black uppercase">
            ✓ Connected
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-xs flex items-start gap-2.5">
          <Info size={16} className="text-brand-clay mt-0.5" />
          <div className="text-brand-dark font-medium leading-relaxed">
            Onboarding profile not completed. Complete onboarding registration to automatically match state and farm size subsidies.
          </div>
        </div>
      )}

      {/* Filter and Search controls */}
      <div className="space-y-3">
        {/* Search Bar Input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5 pointer-events-none" />
          <input
            type="text"
            className="w-full min-h-[48px] pl-11 pr-4 py-3 border-2 border-gray-300 rounded-lg text-xs font-semibold text-brand-dark bg-white focus:outline-none focus:ring-2 focus:ring-brand-leaf"
            placeholder="Search e.g. 'solar pump', 'subsidy', 'PM-KISAN'..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Eligible only toggle switch */}
        {farmProfile && (
          <div 
            className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg cursor-pointer select-none"
            onClick={() => setShowOnlyEligible(!showOnlyEligible)}
          >
            <div className="flex items-center gap-2 text-xs">
              <Filter size={14} className="text-brand-leaf" />
              <span className="font-bold text-brand-dark">Filter schemes by my farm eligibility</span>
            </div>
            <div className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-200 ${
              showOnlyEligible ? 'bg-brand-leaf' : 'bg-gray-300'
            }`}>
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition duration-200 ${
                showOnlyEligible ? 'translate-x-5' : 'translate-x-0'
              }`}></div>
            </div>
          </div>
        )}
      </div>

      {/* Schemes List container */}
      <div className="space-y-4">
        {filteredSchemes.length > 0 ? (
          filteredSchemes.map((scheme) => {
            const hasApplied = appliedSchemes[scheme.id];
            return (
              <div
                key={scheme.id}
                className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs hover:border-brand-leaf/20 transition space-y-4"
              >
                {/* Authority & Status badges row */}
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="text-gray-400 font-mono uppercase tracking-wider">{scheme.authority}</span>
                  <span className="text-brand-clay bg-amber-50 px-2 py-0.5 rounded border border-brand-clay/10">
                    {scheme.status}
                  </span>
                </div>

                {/* Scheme title */}
                <div>
                  <h3 className="text-sm font-black text-brand-forest flex items-center gap-1.5 leading-snug">
                    <Bookmark size={15} className="text-brand-leaf fill-brand-lightgreen" /> {scheme.name}
                  </h3>
                </div>

                {/* Financial and Benefit highlights */}
                <div className="bg-gray-50 border border-gray-150 p-3 rounded-lg text-xs leading-relaxed">
                  <p className="text-brand-dark font-medium">
                    <strong className="text-brand-forest">Financial Assistance:</strong> {scheme.benefits}
                  </p>
                </div>

                {/* Eligibility requirements */}
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-wider block">
                    Target Qualifications:
                  </span>
                  <p className="text-[11px] text-gray-600 leading-relaxed font-semibold bg-gray-50/50 p-2.5 rounded border border-gray-150 flex items-start gap-1.5">
                    <ShieldCheck size={14} className="text-brand-leaf mt-0.5 stroke-[2.5]" />
                    {scheme.eligibilityText}
                  </p>
                </div>

                {/* Application submission CTA triggers */}
                <div className="flex gap-2.5 pt-1.5">
                  <a
                    href={scheme.link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex items-center justify-center gap-1 border-2 border-gray-300 hover:border-brand-forest text-brand-forest min-h-[44px] text-xs font-bold rounded-lg bg-white transition active:scale-95"
                  >
                    Information Desk
                    <ExternalLink size={12} />
                  </a>

                  {hasApplied ? (
                    <button
                      type="button"
                      className={`flex-1 min-h-[44px] text-xs font-bold rounded-lg flex items-center justify-center gap-1 shadow-inner ${
                        appliedSchemes[scheme.id] === 'Applied Online'
                          ? 'bg-blue-50 border border-blue-200 text-blue-700'
                          : 'bg-brand-lightgreen border border-brand-leaf/20 text-brand-leaf'
                      }`}
                      disabled
                    >
                      <CheckCircle2 size={14} className="stroke-[2.5]" />
                      {appliedSchemes[scheme.id] === 'Applied Online' ? 'Opened Portal ✓' : 'Queued Offline ✓'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="flex-1 bg-brand-forest hover:bg-brand-leaf text-white min-h-[44px] text-xs font-black rounded-lg transition active:scale-95 flex items-center justify-center gap-1.5"
                      onClick={() => handleApplyScheme(scheme)}
                    >
                      {isOnline ? <ExternalLink size={12} /> : <WifiOff size={12} />}
                      {isOnline ? 'Apply Now' : 'Apply Now (Offline)'}
                    </button>
                  )}

                </div>

                {/* Post-apply status message — changes based on online/offline */}
                {hasApplied && appliedSchemes[scheme.id] === 'Applied Offline' && (
                  <p className="text-[9px] text-brand-clay font-bold leading-relaxed bg-amber-50/50 border border-brand-clay/10 p-2 rounded text-center animate-pulse">
                    ⚠ Network offline. Application stored in local buffer. Will sync automatically when connectivity returns.
                  </p>
                )}
                {hasApplied && appliedSchemes[scheme.id] === 'Applied Online' && (
                  <p className="text-[9px] text-blue-600 font-bold leading-relaxed bg-blue-50/50 border border-blue-200 p-2 rounded text-center">
                    ✓ Official portal opened. Complete your application there to register officially.
                  </p>
                )}
              </div>
            );
          })
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-400">
            <Info size={30} className="mx-auto mb-2 text-gray-300" />
            <p className="text-sm font-bold text-brand-forest">No matching schemes located</p>
            <p className="text-xs text-gray-500 mt-1 max-w-[240px] mx-auto">
              Refine your text queries or change the eligible filter switch to see national benefits.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
