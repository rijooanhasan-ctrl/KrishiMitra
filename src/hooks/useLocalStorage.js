import { useState, useEffect } from 'react';

/**
 * Custom hook to manage state in LocalStorage and trigger immediate offline save notifications.
 * Uses React's functional state updater pattern to avoid stale-closure overwrites
 * when multiple setState calls are made in quick succession.
 * @param {string} key LocalStorage key
 * @param {any} initialValue Default state value
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error("LocalStorage read error for key: ", key, error);
      return initialValue;
    }
  });

  // Sync state → localStorage whenever storedValue changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
      // Dispatch custom event for global feedback toasts
      window.dispatchEvent(new CustomEvent('offline-data-saved', {
        detail: {
          key,
          message: 'Saved locally',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        }
      }));
    } catch (error) {
      console.error("LocalStorage write error for key: ", key, error);
    }
  }, [key, storedValue]);

  const setValue = (value) => {
    // Pass functions straight through to setStoredValue so React chains
    // multiple functional updates correctly (prevents stale closure overwrites).
    setStoredValue(value);
  };

  return [storedValue, setValue];
}
