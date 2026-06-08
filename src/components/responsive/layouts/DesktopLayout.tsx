import React from 'react';
import { cn } from '@/lib/utils';

interface DesktopLayoutProps {
  children: React.ReactNode;
  className?: string;
  showSidebar?: boolean;
  sidebarWidth?: string;
}

export const DesktopLayout: React.FC<DesktopLayoutProps> = ({
  children,
  className,
  showSidebar = true,
  sidebarWidth = "256px"
}) => {
  return (
    <div className={cn(
      "flex min-h-screen bg-background",
      "transition-all duration-300",
      className
    )}>
      {/* Sidebar area */}
      {showSidebar && (
        <aside 
          className="flex-shrink-0 border-r bg-card"
          style={{ width: sidebarWidth }}
        >
          <div className="h-full overflow-y-auto">
            {/* Sidebar will be injected here */}
          </div>
        </aside>
      )}
      
      {/* Main content area */}
      <main className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}; 