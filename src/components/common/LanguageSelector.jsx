import React, { useState, useEffect, useRef } from 'react';
import { Globe } from 'lucide-react';

// Supported Indian + English languages
const LANGUAGES = [
  { code: 'en', label: 'English',    native: 'English',  flag: '🇬🇧' },
  { code: 'hi', label: 'Hindi',      native: 'हिंदी',     flag: '🇮🇳' },
  { code: 'kn', label: 'Kannada',    native: 'ಕನ್ನಡ',     flag: '🇮🇳' },
  { code: 'mr', label: 'Marathi',    native: 'मराठी',     flag: '🇮🇳' },
  { code: 'te', label: 'Telugu',     native: 'తెలుగు',    flag: '🇮🇳' },
  { code: 'ta', label: 'Tamil',      native: 'தமிழ்',     flag: '🇮🇳' },
  { code: 'bn', label: 'Bengali',    native: 'বাংলা',     flag: '🇮🇳' },
  { code: 'gu', label: 'Gujarati',   native: 'ગુજરાતી',   flag: '🇮🇳' },
  { code: 'pa', label: 'Punjabi',    native: 'ਪੰਜਾਬੀ',    flag: '🇮🇳' },
  { code: 'ml', label: 'Malayalam',  native: 'മലയാളം',    flag: '🇮🇳' },
  { code: 'or', label: 'Odia',       native: 'ଓଡ଼ିଆ',      flag: '🇮🇳' },
  { code: 'ur', label: 'Urdu',       native: 'اردو',      flag: '🇵🇰' },
];

const STORAGE_KEY = 'km_language';

// Inject Google Translate widget script once
let _translateScriptLoaded = false;
const loadGoogleTranslate = (langCode) => {
  // Set cookie so Google Translate knows the target language
  const cookieVal = langCode === 'en'
    ? ''
    : `/en/${langCode}`;
  document.cookie = `googtrans=${cookieVal}; path=/; domain=${window.location.hostname}`;
  document.cookie = `googtrans=${cookieVal}; path=/`;

  if (_translateScriptLoaded) {
    // Re-initialize if already loaded
    if (window.google?.translate?.TranslateElement) {
      try {
        new window.google.translate.TranslateElement({
          pageLanguage: 'en',
          includedLanguages: LANGUAGES.map(l => l.code).join(','),
          autoDisplay: false,
        }, 'google_translate_element');
      } catch { /* ignore */ }
    }
    return;
  }

  window.googleTranslateElementInit = () => {
    new window.google.translate.TranslateElement({
      pageLanguage: 'en',
      includedLanguages: LANGUAGES.map(l => l.code).join(','),
      autoDisplay: false,
    }, 'google_translate_element');
  };

  const script = document.createElement('script');
  script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  script.async = true;
  document.head.appendChild(script);
  _translateScriptLoaded = true;
};

// Apply translation by triggering the hidden Google Translate select
const applyGoogleTranslation = (langCode) => {
  if (langCode === 'en') {
    // Reset to English
    const iframe = document.querySelector('.goog-te-banner-frame');
    if (iframe) {
      const innerDoc = iframe.contentDocument || iframe.contentWindow?.document;
      const restoreBtn = innerDoc?.querySelector('.goog-te-button button');
      if (restoreBtn) { restoreBtn.click(); return; }
    }
    // Fallback: clear cookie and reload
    document.cookie = `googtrans=; path=/; expires=${new Date(0).toUTCString()}`;
    document.cookie = `googtrans=; path=/; domain=${window.location.hostname}; expires=${new Date(0).toUTCString()}`;
    window.location.reload();
    return;
  }

  const selectEl = document.querySelector('.goog-te-combo');
  if (selectEl) {
    selectEl.value = langCode;
    selectEl.dispatchEvent(new Event('change'));
  } else {
    // Widget not ready yet — set cookie and reload
    const cookieVal = `/en/${langCode}`;
    document.cookie = `googtrans=${cookieVal}; path=/; domain=${window.location.hostname}`;
    document.cookie = `googtrans=${cookieVal}; path=/`;
    window.location.reload();
  }
};

export function LanguageSelector({ compact = false, position = 'up' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeLang, setActiveLang] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) || 'en';
  });
  const dropdownRef = useRef(null);

  // Load Google Translate on mount
  useEffect(() => {
    loadGoogleTranslate(activeLang);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Bulletproof interval to hide Google Translate banners and reset body styling dynamically
  useEffect(() => {
    const hideTranslateUI = () => {
      // Find the Google Translate iframe banner
      const banner = document.querySelector('.goog-te-banner-frame') || 
                     document.querySelector('iframe.skiptranslate') ||
                     document.querySelector('iframe[class*="goog"]');
      if (banner) {
        banner.style.setProperty('display', 'none', 'important');
        banner.style.setProperty('visibility', 'hidden', 'important');
      }

      // Hide all dynamic tooltip elements
      const tooltips = document.querySelectorAll('#goog-gt-tt, .goog-tooltip, .goog-te-balloon-active');
      tooltips.forEach(el => {
        el.style.setProperty('display', 'none', 'important');
        el.style.setProperty('visibility', 'hidden', 'important');
      });

      // Override the inline 'top' style set on body by the Google script
      if (document.body) {
        document.body.style.setProperty('top', '0px', 'important');
        document.body.style.setProperty('position', 'static', 'important');
      }
      
      // Override the inline 'top' style set on html by the Google script
      const htmlEl = document.documentElement;
      if (htmlEl) {
        htmlEl.style.setProperty('top', '0px', 'important');
        htmlEl.style.setProperty('position', 'static', 'important');
      }
    };

    hideTranslateUI();
    const interval = setInterval(hideTranslateUI, 200);
    return () => clearInterval(interval);
  }, []);

  const handleSelect = (lang) => {
    setActiveLang(lang.code);
    localStorage.setItem(STORAGE_KEY, lang.code);
    setIsOpen(false);
    applyGoogleTranslation(lang.code);
  };

  const current = LANGUAGES.find(l => l.code === activeLang) || LANGUAGES[0];

  return (
    <div ref={dropdownRef} className="relative w-full">
      {/* Hidden Google Translate widget container */}
      <div id="google_translate_element" className="hidden" />

      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border transition-all duration-200
          bg-white/10 border-white/15 hover:bg-white/20 hover:border-brand-lightgreen/50
          text-white cursor-pointer active:scale-95`}
        aria-label="Select Language"
      >
        <Globe size={15} className="text-brand-lightgreen flex-shrink-0 stroke-[2.5]" />
        <span className="text-xs font-bold flex-1 text-left truncate">
          {current.flag} {compact ? current.code.toUpperCase() : current.native}
        </span>
        <svg
          className={`w-3 h-3 text-white/60 flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className={`absolute ${
          position === 'down' ? 'top-full mt-2' : 'bottom-full mb-2'
        } left-0 right-0 bg-brand-forest border border-brand-leaf/30 rounded-xl shadow-2xl overflow-hidden z-[999] max-h-72 overflow-y-auto`}>
          <div className="px-3 pt-2.5 pb-1">
            <p className="text-[9px] font-black uppercase tracking-widest text-brand-lightgreen/70">
              Select Language / भाषा चुनें
            </p>
          </div>
          <div className="py-1">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelect(lang)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors duration-150 hover:bg-white/10 cursor-pointer ${
                  activeLang === lang.code ? 'bg-white/15 text-white' : 'text-white/80'
                }`}
              >
                <span className="text-base leading-none">{lang.flag}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-white truncate">{lang.native}</p>
                  <p className="text-[10px] text-white/50 truncate">{lang.label}</p>
                </div>
                {activeLang === lang.code && (
                  <svg className="w-3.5 h-3.5 text-brand-lightgreen flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
