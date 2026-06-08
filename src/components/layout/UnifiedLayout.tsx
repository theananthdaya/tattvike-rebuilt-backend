import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { AdaptiveLayout } from '../responsive/layouts/AdaptiveLayout';
import { AdaptiveNavigation } from '../responsive/navigation/AdaptiveNavigation';

interface UnifiedLayoutProps {
  children: React.ReactNode;
  className?: string;
  role: 'student' | 'teacher' | 'platform_admin' | 'platform_teacher';
  navigationComponent: React.ComponentType<{ isCollapsed: boolean; onToggle: () => void }>;
  showNavigation?: boolean;
}

export const UnifiedLayout: React.FC<UnifiedLayoutProps> = ({
  children,
  className,
  role,
  navigationComponent: NavigationComponent,
  showNavigation = true
}) => {
  const { isMobile, isTablet, isDesktop } = useResponsiveLayout();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Mobile layout with bottom navigation
  if (isMobile) {
    return (
      <div className={cn("flex flex-col min-h-screen bg-background", className)}>
        <main className="flex-1 overflow-hidden pb-20 pt-16">
          <div className="h-full overflow-y-auto p-4">
            {children}
          </div>
        </main>
        <div className="fixed bottom-0 left-0 right-0 z-50">
          <AdaptiveNavigation />
        </div>
      </div>
    );
  }

  // Tablet and Desktop layouts with left sidebar
  if (isTablet || isDesktop) {
    const sidebarWidth = sidebarCollapsed ? "64px" : "256px";
    
    return (
      <AdaptiveLayout
        className={className}
        showNavigation={showNavigation}
        navigationWidth={sidebarWidth}
      >
        {/* Inject the role-specific navigation component */}
        <div className="h-full">
          <NavigationComponent
            isCollapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          />
        </div>
        {children}
      </AdaptiveLayout>
    );
  }

  // Fallback
  return (
    <div className={cn("min-h-screen bg-background", className)}>
      {children}
    </div>
  );
};
