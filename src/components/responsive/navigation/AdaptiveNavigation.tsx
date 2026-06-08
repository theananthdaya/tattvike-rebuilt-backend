import React from 'react';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { MobileNavigation } from './MobileNavigation';
import { TabletNavigation } from './TabletNavigation';
import { DesktopNavigation } from './DesktopNavigation';

interface AdaptiveNavigationProps {
  className?: string;
  isCollapsed?: boolean;
  onToggle?: () => void;
}

export const AdaptiveNavigation: React.FC<AdaptiveNavigationProps> = ({
  className,
  isCollapsed = false,
  onToggle
}) => {
  const { 
    deviceType, 
    isMobile, 
    isTablet, 
    isDesktop 
  } = useResponsiveLayout();

  // Render appropriate navigation based on device type
  if (isMobile) {
    return <MobileNavigation className={className} />;
  }

  if (isTablet) {
    return <TabletNavigation className={className} />;
  }

  if (isDesktop) {
    return (
      <DesktopNavigation 
        className={className}
        isCollapsed={isCollapsed}
        onToggle={onToggle}
      />
    );
  }

  // Fallback to desktop navigation
  return (
    <DesktopNavigation 
      className={className}
      isCollapsed={isCollapsed}
      onToggle={onToggle}
    />
  );
}; 