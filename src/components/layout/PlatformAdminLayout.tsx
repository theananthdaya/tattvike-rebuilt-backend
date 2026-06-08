// DEPRECATED: Use RoleBasedLayouts.PlatformAdminLayout instead
// This file is kept for backward compatibility but should be replaced
import React from 'react';
import { PlatformAdminLayout as NewPlatformAdminLayout } from './RoleBasedLayouts';

interface PlatformAdminLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export const PlatformAdminLayout: React.FC<PlatformAdminLayoutProps> = (props) => {
  return <NewPlatformAdminLayout {...props} />;
};
