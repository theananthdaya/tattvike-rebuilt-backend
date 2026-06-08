import React from 'react';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { MobileLayout } from './MobileLayout';
import { TabletLayout } from './TabletLayout';
import { DesktopLayout } from './DesktopLayout';

interface AdaptiveLayoutProps {
  children: React.ReactNode;
  className?: string;
  showNavigation?: boolean;
  navigationWidth?: string;
}

export const AdaptiveLayout: React.FC<AdaptiveLayoutProps> = ({
  children,
  className,
  showNavigation = true,
  navigationWidth
}) => {
  const { 
    deviceType, 
    isMobile, 
    isTablet, 
    isDesktop,
    getLayoutClasses 
  } = useResponsiveLayout();

  // Render appropriate layout based on device type
  if (isMobile) {
    return (
      <MobileLayout 
        className={className}
        showBottomNav={showNavigation}
      >
        <div className={getLayoutClasses()}>
          {children}
        </div>
      </MobileLayout>
    );
  }

  if (isTablet) {
    return (
      <TabletLayout 
        className={className}
        showLeftNav={showNavigation}
        leftNavWidth={navigationWidth}
      >
        <div className={getLayoutClasses()}>
          {children}
        </div>
      </TabletLayout>
    );
  }

  if (isDesktop) {
    return (
      <DesktopLayout 
        className={className}
        showSidebar={showNavigation}
        sidebarWidth={navigationWidth}
      >
        <div className={getLayoutClasses()}>
          {children}
        </div>
      </DesktopLayout>
    );
  }

  // Fallback to desktop layout
  return (
    <DesktopLayout 
      className={className}
      showSidebar={showNavigation}
      sidebarWidth={navigationWidth}
    >
      <div className={getLayoutClasses()}>
        {children}
      </div>
    </DesktopLayout>
  );
}; 