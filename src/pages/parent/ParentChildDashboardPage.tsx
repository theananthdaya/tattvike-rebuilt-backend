import React from 'react';
import { ParentLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { getLinkedStudents, getChildDashboardMetrics } from '@/services/parentService';
import type { UIStudentClassMetrics } from '@/lib/types/uiModels';
import { ChevronLeft, LayoutDashboard, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { MobileParentChildDashboard } from '@/components/parent/MobileParentChildDashboard';

/** Single subject block: learning progress, exam prep, areas to focus (same structure as teacher student dashboard). */
function SubjectMetricsBlock({
  subjectName,
  metrics,
}: {
  subjectName: string;
  metrics: UIStudentClassMetrics | null;
}) {
  if (!metrics) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{subjectName}</CardTitle>
          <CardDescription>No progress data yet for this subject.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-foreground border-b pb-2">{subjectName}</h2>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Subject learning progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Taught</span>
              <span className="font-medium">{metrics.taughtCount} / {metrics.totalTopics} topics</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${metrics.totalTopics ? (metrics.taughtCount / metrics.totalTopics) * 100 : 0}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Daily revision done</span>
              <span className="font-medium text-amber-600">
                {metrics.revisedCount} / {metrics.taughtCount || metrics.totalTopics}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-amber-500 transition-all"
                style={{
                  width: `${metrics.taughtCount ? (metrics.revisedCount / metrics.taughtCount) * 100 : 0}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Practiced (2 per topic)</span>
              <span className="font-medium">{metrics.practicedCount} / {metrics.taughtCount || metrics.totalTopics}</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-muted-foreground/50 transition-all"
                style={{
                  width: `${metrics.taughtCount
                    ? (metrics.practicedCount / metrics.taughtCount) * 100
                    : 0}%`,
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Exam preparation</CardTitle>
          </CardHeader>
          <CardContent>
            {metrics.examPracticesTotal > 0 || metrics.nextExamDate || (metrics.examTopicsTotal != null && metrics.examTopicsTotal > 0) ? (
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="font-medium">
                  {metrics.nextExamDate
                    ? (metrics.nextExamScheduleTitle ?? 'Next exam')
                    : 'Exam practice'}
                </p>
                {metrics.nextExamDate && (
                  <p className="text-sm text-muted-foreground">
                    In {Math.max(0, Math.ceil((new Date(metrics.nextExamDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))} days
                  </p>
                )}
                <p className="mt-1 text-sm text-muted-foreground">
                  Revision: {metrics.examTopicsTotal > 0 ? `${metrics.examTopicsRevised}/${metrics.examTopicsTotal}` : `${metrics.revisedCount}/${metrics.totalTopics}`} · Practice: {metrics.examPracticesCompleted}/{metrics.examPracticesTotal}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all"
                    style={{
                      width: `${metrics.examTopicsTotal > 0
                        ? (metrics.examTopicsRevised / metrics.examTopicsTotal) * 100
                        : metrics.totalTopics
                          ? (metrics.revisedCount / metrics.totalTopics) * 100
                          : 0}%`,
                    }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No exam practice data for this subject.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">No recent activity recorded.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Areas to focus</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-amber-700 dark:text-amber-400">
              {metrics.needsAttention && metrics.needsAttentionReason && (
                <li className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {metrics.needsAttentionReason}
                </li>
              )}
              {metrics.examAtRisk && metrics.examAtRiskReason && (
                <li className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {metrics.examAtRiskReason}
                </li>
              )}
              {!metrics.needsAttention && !metrics.examAtRisk && (
                <li className="text-muted-foreground">No specific areas to focus right now.</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/**
 * Parent view of a single linked child's learning dashboard.
 * Combined view grouped by subject (same diagnostics/nudges as teacher student dashboard).
 */
export default function ParentChildDashboardPage() {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { isMobile } = useResponsiveLayout();

  const { data: linkedStudents, isLoading: isLoadingLinks } = useQuery({
    queryKey: ['parentLinkedStudents', profile?.id],
    queryFn: () => getLinkedStudents(profile?.id || ''),
    enabled: !!profile?.id,
  });

  const { data: subjectMetrics, isLoading: isLoadingMetrics } = useQuery({
    queryKey: ['childDashboardMetrics', profile?.id, studentId],
    queryFn: () => getChildDashboardMetrics(profile!.id, studentId!),
    enabled: !!profile?.id && !!studentId && !!linkedStudents?.some((l) => l.studentId === studentId),
  });

  const link = linkedStudents?.find((l) => l.studentId === studentId);
  const childName = link?.studentName || link?.studentEmail || 'Child';

  if (isMobile) {
    return (
      <ParentLayout>
        <MobileParentChildDashboard />
      </ParentLayout>
    );
  }

  if (isLoadingLinks) {
    return (
      <ParentLayout>
        <div className="space-y-6 p-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full" />
        </div>
      </ParentLayout>
    );
  }

  if (!studentId || !link) {
    return (
      <ParentLayout>
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>Child not found</CardTitle>
              <CardDescription>This child is not linked to your account. Link them from My Children.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={() => navigate('/parent/children')}>
                <ChevronLeft className="h-4 w-4 mr-2" />
                My Children
              </Button>
            </CardContent>
          </Card>
        </div>
      </ParentLayout>
    );
  }

  return (
    <ParentLayout>
      <div className="space-y-6 p-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/parent/children')} aria-label="Back to My Children">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <LayoutDashboard className="h-6 w-6" />
              {childName} – Child dashboard
            </h1>
            <p className="text-muted-foreground text-sm">
              Learning progress and areas to focus by subject.
            </p>
          </div>
        </div>

        {isLoadingMetrics ? (
          <Skeleton className="h-64 w-full" />
        ) : subjectMetrics && subjectMetrics.length > 0 ? (
          <div className="space-y-10">
            {subjectMetrics.map((item) => (
              <SubjectMetricsBlock
                key={item.boardGradeSubjectId}
                subjectName={item.subjectName}
                metrics={item.metrics}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <p className="mb-4">
                No subjects or progress data yet for this child. They may need to be assigned to a class at school.
              </p>
              <Button variant="outline" onClick={() => navigate('/parent/chat-monitoring?studentId=' + studentId)}>
                View Chat Monitoring
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </ParentLayout>
  );
}
