import React from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { ChevronRight, Stethoscope, AlertCircle } from 'lucide-react';
import { TeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useStudentDashboardMetrics } from '@/hooks/useTeacherClassDashboard';

/** State passed when navigating from Class Dashboard to Student Dashboard */
export interface TeacherStudentDashboardLocationState {
  boardGradeSubjectId: string;
  schoolGradeId: string;
  subjectName?: string;
  grade?: number;
  /** Selector value so Class Dashboard can restore selection when returning */
  classSelectorValue?: string;
}

export default function TeacherStudentDashboardPage() {
  const { userId } = useParams<{ userId: string }>();
  const location = useLocation();
  const state = location.state as TeacherStudentDashboardLocationState | null;

  const boardGradeSubjectId = state?.boardGradeSubjectId ?? new URLSearchParams(location.search).get('boardGradeSubjectId') ?? undefined;
  const schoolGradeId = state?.schoolGradeId ?? undefined;
  const subjectName = state?.subjectName;
  const grade = state?.grade;

  const { data: metrics, isLoading, error } = useStudentDashboardMetrics(userId ?? undefined, boardGradeSubjectId);

  const backToClassDashboardUrl = '/teacher/class-dashboard';
  const backToClassDashboardState = state
    ? { selectedClassValue: state.classSelectorValue, boardGradeSubjectId: state.boardGradeSubjectId, schoolGradeId: state.schoolGradeId }
    : undefined;

  const studentName = metrics?.studentName ?? 'Student';

  return (
    <TeacherLayout>
      <div className="space-y-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link
            to={backToClassDashboardUrl}
            state={backToClassDashboardState}
            className="text-primary hover:underline"
          >
            Class Dashboard
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-foreground">{studentName}</span>
        </nav>

        {error && (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="pt-4">
              <p className="text-sm text-destructive">{error.message}</p>
            </CardContent>
          </Card>
        )}

        {!error && !userId && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <p>Invalid student. Go back to Class Dashboard and select a student.</p>
              <Button variant="outline" className="mt-4" asChild>
                <Link to={backToClassDashboardUrl} state={backToClassDashboardState}>
                  Back to Class Dashboard
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {!error && userId && !boardGradeSubjectId && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <p>Missing class context. Open this student from the Class Dashboard.</p>
              <Button variant="outline" className="mt-4" asChild>
                <Link to={backToClassDashboardUrl}>Back to Class Dashboard</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {!error && userId && boardGradeSubjectId && isLoading && (
          <div className="text-sm text-muted-foreground">Loading…</div>
        )}

        {!error && userId && boardGradeSubjectId && !isLoading && !metrics && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <p>No data for this student in this subject yet.</p>
              <Button variant="outline" className="mt-4" asChild>
                <Link to={backToClassDashboardUrl} state={backToClassDashboardState}>
                  Back to Class Dashboard
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {!error && userId && boardGradeSubjectId && !isLoading && metrics && (
          <>
            {/* Header — match mockup: avatar (blue circle), name, grade · subject, orange Diagnostics button */}
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-semibold text-lg">
                  {(metrics.studentName ?? '?').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-gray-900">{metrics.studentName ?? 'Student'}</h1>
                  <p className="text-sm text-gray-500">
                    {subjectName ?? 'Subject'}
                    {grade != null ? ` · Grade ${grade}` : ''}
                  </p>
                </div>
              </div>
              <Button asChild className="bg-amber-500 hover:bg-amber-600 text-white shrink-0">
                <Link
                  to={`/teacher/class-dashboard/student/${userId}/diagnostics`}
                  state={{ ...state, userId }}
                  className="inline-flex items-center gap-2"
                >
                  <Stethoscope className="h-4 w-4" />
                  Diagnostics & intervention
                </Link>
              </Button>
            </header>

            <p className="text-sm text-gray-500">
              This is the <strong>Student Dashboard</strong> screen. Use &ldquo;Diagnostics & intervention&rdquo; to see suggested actions, or go back to Class Dashboard.
            </p>

            {/* Top row: Subject learning progress (2 cols) + Exam preparation (1 col) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">Subject learning progress</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Taught</span>
                    <span className="font-medium">{metrics.taughtCount} / {metrics.totalTopics} topics</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all"
                      style={{ width: `${metrics.totalTopics ? (metrics.taughtCount / metrics.totalTopics) * 100 : 0}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Daily revision done</span>
                    <span className="font-medium text-amber-600">
                      {metrics.revisedCount} / {metrics.taughtCount || metrics.totalTopics}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all"
                      style={{
                        width: `${metrics.taughtCount ? (metrics.revisedCount / metrics.taughtCount) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Practiced (2 per topic)</span>
                    <span className="font-medium">{metrics.practicedCount} / {metrics.taughtCount || metrics.totalTopics}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-gray-400 transition-all"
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
                  <CardTitle className="text-lg font-semibold text-gray-900">Exam preparation</CardTitle>
                </CardHeader>
                <CardContent>
                  {metrics.examPracticesTotal > 0 || metrics.nextExamDate ? (
                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="font-medium text-gray-900">
                        {metrics.nextExamDate
                          ? (metrics.nextExamScheduleTitle ?? 'Next exam')
                          : 'Exam practice'}
                      </p>
                      {metrics.nextExamDate && (
                        <p className="text-sm text-gray-500">
                          In {Math.max(0, Math.ceil((new Date(metrics.nextExamDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))} days
                        </p>
                      )}
                      <p className="mt-1 text-sm text-gray-500">
                        Revision: {metrics.revisedCount}/{metrics.totalTopics} · Practice: {metrics.examPracticesCompleted}/{metrics.examPracticesTotal}
                      </p>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                        <div
                          className="h-full rounded-full bg-amber-500 transition-all"
                          style={{
                            width: `${metrics.totalTopics
                              ? (metrics.revisedCount / metrics.totalTopics) * 100
                              : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No exam practice data for this subject.</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Bottom row: Recent activity + Areas to focus */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">Recent activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm">
                    {/* Placeholder: aggregation does not yet include activity; show empty state */}
                    <li className="text-muted-foreground">No recent activity recorded.</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">Areas to focus</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-amber-700">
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

            <div className="pt-2">
              <Button variant="outline" asChild>
                <Link to={backToClassDashboardUrl} state={backToClassDashboardState}>
                  Back to Class Dashboard
                </Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </TeacherLayout>
  );
}
