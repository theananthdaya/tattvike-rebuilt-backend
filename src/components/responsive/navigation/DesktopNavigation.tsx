import React from 'react';
import { Sidebar } from '@/components/layout/Sidebar';

interface DesktopNavigationProps {
  className?: string;
  isCollapsed?: boolean;
  onToggle?: () => void;
}

export const DesktopNavigation: React.FC<DesktopNavigationProps> = ({
  className,
  isCollapsed = false,
  onToggle
}) => {
  return (
    <Sidebar 
      isCollapsed={isCollapsed}
      onToggle={onToggle}
      className={className}
    />
  );
}; 