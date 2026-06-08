import React from 'react';
import { ParentLayout } from '@/components/layout/RoleBasedLayouts';
import { AuthenticityDashboard } from '@/components/parent/AuthenticityDashboard';
import { MobileAuthenticityDashboard } from '@/components/parent/MobileAuthenticityDashboard';
import { useSearchParams } from 'react-router-dom';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

export default function ChatMonitoringPage() {
  const [searchParams] = useSearchParams();
  const studentId = searchParams.get('studentId') || undefined;
  const { isMobile } = useResponsiveLayout();

  if (isMobile) {
    return (
      <ParentLayout>
        <MobileAuthenticityDashboard initialStudentId={studentId} />
      </ParentLayout>
    );
  }

  return (
    <ParentLayout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Chat Monitoring</h1>
          <p className="text-muted-foreground mt-2">
            Monitor your child's chat activity and authenticity scores
          </p>
        </div>
        <AuthenticityDashboard studentId={studentId} />
      </div>
    </ParentLayout>
  );
}


