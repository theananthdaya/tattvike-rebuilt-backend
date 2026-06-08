import React from 'react';
import { useSplashScreen } from '@/hooks/useSplashScreen';
import { SplashScreen } from '@/components/ui/SplashScreen';

interface AppWrapperProps {
  children: React.ReactNode;
}

export const AppWrapper: React.FC<AppWrapperProps> = ({ children }) => {
  const { showSplash, isLoading, hideSplash } = useSplashScreen({
    duration: 3000,
    showOnFirstVisit: false // Show on every visit
  });

  if (isLoading) {
    return null; // Don't render anything while checking splash status
  }

  return (
    <>
      {showSplash && (
        <SplashScreen 
          onComplete={hideSplash}
          duration={3000}
          showProgress={true}
        />
      )}
      {children}
    </>
  );
};
