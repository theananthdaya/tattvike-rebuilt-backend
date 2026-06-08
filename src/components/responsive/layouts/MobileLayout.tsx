import React from 'react';
import { cn } from '@/lib/utils';

interface MobileLayoutProps {
  children: React.ReactNode;
  className?: string;
  showBottomNav?: boolean;
}

export const MobileLayout: React.FC<MobileLayoutProps> = ({
  children,
  className,
  showBottomNav = true
}) => {
  return (
    <div className={cn(
      "flex flex-col min-h-screen bg-background",
      "transition-all duration-300",
      showBottomNav && "pb-20", // Space for bottom navigation
      className
    )}>
      {/* Main content area */}
      <main className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          {children}
        </div>
      </main>
      
      {/* Bottom navigation placeholder - will be rendered by MobileNavigation */}
      {showBottomNav && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t">
          {/* Bottom navigation will be injected here */}
        </div>
      )}
    </div>
  );
}; 