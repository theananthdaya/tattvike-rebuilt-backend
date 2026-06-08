import React from 'react';
import { cn } from '@/lib/utils';

interface TabletLayoutProps {
  children: React.ReactNode;
  className?: string;
  showLeftNav?: boolean;
  leftNavWidth?: string;
}

export const TabletLayout: React.FC<TabletLayoutProps> = ({
  children,
  className,
  showLeftNav = true,
  leftNavWidth = "280px"
}) => {
  return (
    <div className={cn(
      "flex min-h-screen bg-background",
      "transition-all duration-300",
      className
    )}>
      {/* Left navigation area */}
      {showLeftNav && (
        <aside 
          className="flex-shrink-0 border-r bg-card"
          style={{ width: leftNavWidth }}
        >
          <div className="h-full overflow-y-auto">
            {/* Left navigation will be injected here */}
          </div>
        </aside>
      )}
      
      {/* Main content area */}
      <main className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}; 