import React from 'react';
import { AppLayout } from './AppLayout';
import { PastPlannedTopicsPrompt } from '@/components/school-teacher/PastPlannedTopicsPrompt';

// Student Layout
export const StudentLayout: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <AppLayout
    role="student"
    className={className}
    showNavigation={true}
  >
    {children}
  </AppLayout>
);

// Teacher Layout
export const TeacherLayout: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <AppLayout
    role="teacher"
    className={className}
    showNavigation={true}
  >
    <PastPlannedTopicsPrompt />
    {children}
  </AppLayout>
);

// Platform Admin Layout
export const PlatformAdminLayout: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <AppLayout
    role="platform_admin"
    className={className}
    showNavigation={true}
  >
    {children}
  </AppLayout>
);

// Platform Teacher Layout
export const PlatformTeacherLayout: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <AppLayout
    role="platform_teacher"
    className={className}
    showNavigation={true}
  >
    {children}
  </AppLayout>
);

// School Admin Layout
export const SchoolAdminLayout: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <AppLayout
    role="school_admin"
    className={className}
    showNavigation={true}
  >
    {children}
  </AppLayout>
);

// Parent Layout
export const ParentLayout: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <AppLayout
    role="parent"
    className={className}
    showNavigation={true}
  >
    {children}
  </AppLayout>
);
