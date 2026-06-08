import { useState, useEffect } from 'react';

interface UseSplashScreenOptions {
  duration?: number;
  showOnFirstVisit?: boolean;
  storageKey?: string;
}

export const useSplashScreen = (options: UseSplashScreenOptions = {}) => {
  const {
    duration = 3000,
    showOnFirstVisit = true,
    storageKey = 'tattvik-splash-shown'
  } = options;

  const [showSplash, setShowSplash] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSplashStatus = () => {
      if (showOnFirstVisit) {
        // Show only on first visit
        const hasShownSplash = localStorage.getItem(storageKey);
        if (!hasShownSplash) {
          setShowSplash(true);
          localStorage.setItem(storageKey, 'true');
        }
      } else {
        // Show on every visit
        setShowSplash(true);
      }
      setIsLoading(false);
    };

    // Small delay to ensure smooth transition
    const timer = setTimeout(checkSplashStatus, 100);
    return () => clearTimeout(timer);
  }, [showOnFirstVisit, storageKey]);

  const hideSplash = () => {
    setShowSplash(false);
  };

  const resetSplash = () => {
    localStorage.removeItem(storageKey);
    setShowSplash(true);
  };

  return {
    showSplash,
    isLoading,
    hideSplash,
    resetSplash
  };
};
