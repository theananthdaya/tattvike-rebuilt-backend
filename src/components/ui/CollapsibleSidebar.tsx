import React, { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CollapsibleSidebarProps {
  /** Whether the sidebar is collapsed */
  isCollapsed: boolean;
  /** Callback when toggle button is clicked */
  onToggle: () => void;
  /** Header content (shown when expanded) */
  header?: ReactNode;
  /** Main content area */
  children: ReactNode;
  /** Footer content (optional) */
  footer?: ReactNode;
  /** Custom width when expanded (default: 256px / w-64) */
  expandedWidth?: string;
  /** Custom width when collapsed (default: 64px / w-16) */
  collapsedWidth?: string;
  /** Additional className for the sidebar container */
  className?: string;
  /** Show toggle button (default: true) */
  showToggle?: boolean;
}

/**
 * Reusable Collapsible Sidebar Component
 * Provides consistent collapse/expand behavior and styling
 * Used by both main navigation sidebar and chat thread sidebar
 */
export const CollapsibleSidebar: React.FC<CollapsibleSidebarProps> = ({
  isCollapsed,
  onToggle,
  header,
  children,
  footer,
  expandedWidth = 'w-64',
  collapsedWidth = 'w-16',
  className,
  showToggle = true,
}) => {
  return (
    <div
      className={cn(
        'flex h-full flex-col border-r bg-card transition-all duration-300',
        isCollapsed ? collapsedWidth : expandedWidth,
        className
      )}
    >
      {/* Header */}
      {(header || showToggle) && (
        <div className="flex h-16 items-center justify-between border-b px-4 flex-shrink-0">
          {!isCollapsed && header && (
            <div className="flex-1 min-w-0">
              {header}
            </div>
          )}
          {showToggle && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggle}
              className="flex-shrink-0"
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </Button>
          )}
        </div>
      )}

      {/* Main Content */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="px-3 py-2">
          {children}
        </div>
      </ScrollArea>

      {/* Footer */}
      {footer && (
        <div className="border-t flex-shrink-0">
          {footer}
        </div>
      )}
    </div>
  );
};

