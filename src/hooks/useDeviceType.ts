import { useState, useEffect } from 'react';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type DeviceCapabilities = {
  hasTouch: boolean;
  hasVoice: boolean;
  hasOffline: boolean;
  screenWidth: number;
  screenHeight: number;
  connectionSpeed: 'slow' | 'medium' | 'fast' | 'unknown';
};

// Breakpoints based on UI design guidelines
const BREAKPOINTS = {
  mobile: { min: 320, max: 480 },
  tablet: { min: 481, max: 1024 },
  desktop: { min: 1025, max: Infinity }
} as const;

export const useDeviceType = () => {
  const [deviceType, setDeviceType] = useState<DeviceType>('desktop');
  const [capabilities, setCapabilities] = useState<DeviceCapabilities>({
    hasTouch: false,
    hasVoice: false,
    hasOffline: false,
    screenWidth: 0,
    screenHeight: 0,
    connectionSpeed: 'unknown'
  });

  useEffect(() => {
    const checkDevice = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      // Determine device type based on width
      let newDeviceType: DeviceType;
      if (width <= BREAKPOINTS.mobile.max) {
        newDeviceType = 'mobile';
      } else if (width <= BREAKPOINTS.tablet.max) {
        newDeviceType = 'tablet';
      } else {
        newDeviceType = 'desktop';
      }

      // Check device capabilities
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const hasVoice = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
      const hasOffline = 'serviceWorker' in navigator;
      
      // Estimate connection speed (basic implementation)
      const connectionSpeed = (() => {
        if ('connection' in navigator) {
          const connection = (navigator as any).connection;
          if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
            return 'slow';
          } else if (connection.effectiveType === '3g') {
            return 'medium';
          } else if (connection.effectiveType === '4g') {
            return 'fast';
          }
        }
        return 'unknown';
      })();

      setDeviceType(newDeviceType);
      setCapabilities({
        hasTouch,
        hasVoice,
        hasOffline,
        screenWidth: width,
        screenHeight: height,
        connectionSpeed
      });
    };

    // Initial check
    checkDevice();

    // Listen for resize events
    window.addEventListener('resize', checkDevice);
    
    // Listen for connection changes
    if ('connection' in navigator) {
      (navigator as any).connection.addEventListener('change', checkDevice);
    }

    return () => {
      window.removeEventListener('resize', checkDevice);
      if ('connection' in navigator) {
        (navigator as any).connection.removeEventListener('change', checkDevice);
      }
    };
  }, []);

  return {
    deviceType,
    capabilities,
    isMobile: deviceType === 'mobile',
    isTablet: deviceType === 'tablet',
    isDesktop: deviceType === 'desktop',
    breakpoints: BREAKPOINTS
  };
}; 