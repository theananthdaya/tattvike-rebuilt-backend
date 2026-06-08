import React from 'react';
import { ParentLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { getLinkedStudents } from '@/services/parentService';
import { Users, UserPlus, AlertCircle, LayoutDashboard, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { MobileParentDashboard } from '@/components/parent/MobileParentDashboard';

export default function ParentDashboardPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { isMobile } = useResponsiveLayout();

  const { data: linkedStudents, isLoading, error } = useQuery({
    queryKey: ['parentLinkedStudents', profile?.id],
    queryFn: () => getLinkedStudents(profile?.id || ''),
    enabled: !!profile?.id,
  });

  const handleManageChildren = () => navigate('/parent/children');
  const handleOpenChildDashboard = (studentId: string) =>
    navigate(`/parent/child/${studentId}`);
  const handleOpenChatMonitoring = (studentId?: string) => {
    if (studentId) {
      navigate(`/parent/chat-monitoring?studentId=${studentId}`);
    } else {
      navigate('/parent/chat-monitoring');
    }
  };

  if (isMobile) {
    return (
      <ParentLayout>
        <MobileParentDashboard
          linkedStudents={linkedStudents}
          isLoading={isLoading}
          error={error}
          onManageChildren={handleManageChildren}
          onOpenChildDashboard={handleOpenChildDashboard}
          onOpenChatMonitoring={handleOpenChatMonitoring}
        />
      </ParentLayout>
    );
  }

  if (isLoading) {
    return (
      <ParentLayout>
        <div className="space-y-6 p-6">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </ParentLayout>
    );
  }

  if (error) {
    return (
      <ParentLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
            <p className="text-lg text-red-600">Error loading children</p>
          </div>
        </div>
      </ParentLayout>
    );
  }

  return (
    <ParentLayout>
      <div className="space-y-6 p-6">
        <div>
          <h1 className="text-3xl font-bold">Parent Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Monitor your child's learning progress and chat activity
          </p>
        </div>

        {/* My Children Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  My Children
                </CardTitle>
                <CardDescription>
                  {linkedStudents && linkedStudents.length > 0
                    ? `You have ${linkedStudents.length} child${linkedStudents.length > 1 ? 'ren' : ''} linked`
                    : 'No children linked yet'}
                </CardDescription>
              </div>
              <Button onClick={() => navigate('/parent/children')}>
                <UserPlus className="h-4 w-4 mr-2" />
                Link Child
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {linkedStudents && linkedStudents.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {linkedStudents.map((student) => (
                  <Card key={student.studentId} className="overflow-hidden">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="min-w-0">
                          <h3 className="font-semibold truncate">
                            {student.studentName || 'Child'}
                          </h3>
                          <p className="text-sm text-muted-foreground truncate">
                            {student.studentEmail}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1.5"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/parent/child/${student.studentId}`);
                          }}
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Child dashboard
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1.5"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/parent/chat-monitoring?studentId=${student.studentId}`);
                          }}
                        >
                          <BarChart3 className="h-4 w-4" />
                          Chat monitoring
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No children linked</h3>
                <p className="text-muted-foreground mb-4">
                  Link your child&apos;s account to start monitoring their activity
                </p>
                <Button onClick={() => navigate('/parent/children')}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Link Your First Child
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        {linkedStudents && linkedStudents.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks and shortcuts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Button
                  variant="outline"
                  className="h-auto p-4 flex flex-col items-start"
                  onClick={() => navigate('/parent/chat-monitoring')}
                >
                  <span className="font-semibold mb-1">View Chat Monitoring</span>
                  <span className="text-sm text-muted-foreground">
                    Monitor authenticity scores and chat activity
                  </span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto p-4 flex flex-col items-start"
                  onClick={() => navigate('/parent/children')}
                >
                  <span className="font-semibold mb-1">Manage Children</span>
                  <span className="text-sm text-muted-foreground">
                    Link or unlink your children&apos;s accounts
                  </span>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </ParentLayout>
  );
}
