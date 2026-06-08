import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { getStudentAuthenticityDashboard, getLinkedStudents, toggleStrictMode } from '@/services/parentService';
import { AuthenticityScoreBadge } from '@/components/chat/AuthenticityScoreBadge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { AlertCircle, MessageSquare, Shield, BarChart3, ArrowLeft } from 'lucide-react';
import { formatChatTimestamp } from '@/lib/utils/dateUtils';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface MobileAuthenticityDashboardProps {
  initialStudentId?: string;
}

/**
 * Mobile-native chat monitoring (authenticity dashboard). Completely separate design from desktop:
 * full-screen layout, brand-gradient header, child selector as chips, large score card, strict mode, activity list.
 * Rendered only when isMobile; desktop uses AuthenticityDashboard.
 */
export const MobileAuthenticityDashboard: React.FC<MobileAuthenticityDashboardProps> = ({
  initialStudentId,
}) => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [selectedStudentId, setSelectedStudentId] = useState<string | undefined>(initialStudentId);
  const [showStrictModeDialog, setShowStrictModeDialog] = useState(false);

  const { data: linkedStudents, isLoading: isLoadingStudents } = useQuery({
    queryKey: ['parentLinkedStudents', profile?.id],
    queryFn: () => getLinkedStudents(profile?.id || ''),
    enabled: !!profile?.id,
  });

  const { data: dashboardData, isLoading: isLoadingDashboard } = useQuery({
    queryKey: ['authenticityDashboard', selectedStudentId],
    queryFn: () => getStudentAuthenticityDashboard(profile?.id || '', selectedStudentId!),
    enabled: !!selectedStudentId && !!profile?.id,
  });

  useEffect(() => {
    if (!selectedStudentId && linkedStudents && linkedStudents.length > 0) {
      setSelectedStudentId(linkedStudents[0].studentId);
    }
  }, [linkedStudents, selectedStudentId]);

  const toggleStrictMutation = useMutation({
    mutationFn: (enabled: boolean) =>
      toggleStrictMode(profile!.id, selectedStudentId!, enabled),
    onSuccess: (_, enabled) => {
      queryClient.invalidateQueries({ queryKey: ['authenticityDashboard', selectedStudentId] });
      queryClient.invalidateQueries({ queryKey: ['parentLinkedStudents', profile?.id] });
      setShowStrictModeDialog(false);
      toast.success(enabled ? 'Strict mode enabled' : 'Strict mode disabled');
    },
    onError: (err: Error) => {
      toast.error('Update failed', { description: err.message });
    },
  });

  if (isLoadingStudents) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <Skeleton className="h-10 w-10 rounded-full bg-white/20 mb-4" />
          <Skeleton className="h-6 w-32 bg-white/20 mb-2" />
          <Skeleton className="h-4 w-48 bg-white/20" />
        </div>
        <div className="px-4 pb-32 space-y-4">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!linkedStudents || linkedStudents.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <Button
            variant="ghost"
            size="icon"
            className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30 text-white mb-4"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-white">Chat Monitoring</h1>
          <p className="text-blue-100 text-sm mt-1">Authenticity scores and chat activity</p>
        </div>
        <div className="px-4 pb-32">
          <div className="bg-white rounded-xl p-6 text-center border border-gray-100">
            <AlertCircle className="h-12 w-12 mx-auto text-gray-300 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-2">No children linked</h3>
            <p className="text-sm text-gray-500 mb-4">
              Link your child&apos;s account to view their authenticity dashboard.
            </p>
            <Button onClick={() => navigate('/parent/children')}>Link Child</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="brand-gradient p-6 rounded-b-3xl mb-6">
        <Button
          variant="ghost"
          size="icon"
          className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30 text-white mb-4"
          onClick={() => navigate(-1)}
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="h-5 w-5 text-white/90" />
          <h1 className="text-xl font-bold text-white">Chat Monitoring</h1>
        </div>
        <p className="text-blue-100 text-sm">Authenticity scores and chat activity</p>

        {/* Child selector - horizontal scroll chips */}
        <div className="flex gap-2 mt-4 overflow-x-auto pb-1 -mx-1">
          {linkedStudents.map((student) => (
            <button
              key={student.studentId}
              type="button"
              onClick={() => setSelectedStudentId(student.studentId)}
              className={cn(
                'shrink-0 px-3 py-2 rounded-full text-sm font-medium transition-colors',
                selectedStudentId === student.studentId
                  ? 'bg-white text-blue-700'
                  : 'bg-white/20 text-white hover:bg-white/30'
              )}
            >
              {student.studentName || student.studentEmail || 'Child'}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pb-32 space-y-4">
        {!selectedStudentId ? null : isLoadingDashboard ? (
          <>
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </>
        ) : dashboardData ? (
          <>
            {/* Score card */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-gray-900">Authenticity Score</h2>
                <AuthenticityScoreBadge
                  score={dashboardData.authenticityScore}
                  size="lg"
                  showLabel={true}
                />
              </div>
              <div className="h-3 w-full rounded-full bg-gray-200 overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    dashboardData.authenticityScore >= 80
                      ? 'bg-green-500'
                      : dashboardData.authenticityScore >= 50
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                  )}
                  style={{ width: `${dashboardData.authenticityScore}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {dashboardData.authenticityScore >= 80
                  ? 'Excellent engagement'
                  : dashboardData.authenticityScore >= 50
                    ? 'Good engagement'
                    : 'Needs improvement'}
              </p>
            </div>

            {/* Strict mode */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="h-5 w-5 text-blue-600" />
                <h2 className="font-semibold text-gray-900">Strict Mode</h2>
              </div>
              <p className="text-sm text-gray-500 mb-3">
                {dashboardData.strictModeEnabled
                  ? 'Shorter AI responses and more checkpoints'
                  : 'Normal AI assistance'}
              </p>
              <Button
                variant={dashboardData.strictModeEnabled ? 'destructive' : 'default'}
                size="sm"
                className="w-full"
                onClick={() => setShowStrictModeDialog(true)}
              >
                {dashboardData.strictModeEnabled ? 'Disable' : 'Enable'} Strict Mode
              </Button>
            </div>

            {/* Recent activity */}
            {dashboardData.recentActivity && dashboardData.recentActivity.length > 0 && (
              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <h2 className="font-semibold text-gray-900 mb-3">Recent Chat Activity</h2>
                <div className="space-y-2">
                  {dashboardData.recentActivity.map((activity) => (
                    <button
                      key={activity.threadId}
                      type="button"
                      className="w-full flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 active:bg-gray-100 text-left"
                      onClick={() =>
                        navigate(`/parent/thread-viewer/${activity.threadId}?studentId=${selectedStudentId}`)
                      }
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <MessageSquare className="h-4 w-4 text-gray-400 shrink-0" />
                          <span className="font-medium text-sm truncate">{activity.threadTitle}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {formatChatTimestamp(new Date(activity.lastMessageAt))}
                        </p>
                      </div>
                      <AuthenticityScoreBadge score={activity.authenticityScore} size="sm" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* All threads */}
            {dashboardData.threads && dashboardData.threads.length > 0 && (
              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <h2 className="font-semibold text-gray-900 mb-3">
                  All threads ({dashboardData.threads.length})
                </h2>
                <div className="space-y-2">
                  {dashboardData.threads
                    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                    .map((thread) => (
                      <button
                        key={thread.id}
                        type="button"
                        className="w-full flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 active:bg-gray-100 text-left"
                        onClick={() =>
                          navigate(`/parent/thread-viewer/${thread.id}?studentId=${selectedStudentId}`)
                        }
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{thread.title || 'Untitled Chat'}</p>
                          <p className="text-xs text-gray-500">
                            {formatChatTimestamp(new Date(thread.updatedAt))}
                          </p>
                        </div>
                        {thread.authenticityScore != null && (
                          <AuthenticityScoreBadge score={thread.authenticityScore} size="sm" />
                        )}
                      </button>
                    ))}
                </div>
              </div>
            )}

            <AlertDialog open={showStrictModeDialog} onOpenChange={setShowStrictModeDialog}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Strict mode</AlertDialogTitle>
                  <AlertDialogDescription>
                    {dashboardData.strictModeEnabled
                      ? 'Turn off to allow longer AI responses and fewer checkpoints for this child.'
                      : 'Turn on for shorter AI responses and more frequent checkpoints (new conversations).'}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => toggleStrictMutation.mutate(!dashboardData.strictModeEnabled)}
                    disabled={toggleStrictMutation.isPending}
                  >
                    {dashboardData.strictModeEnabled ? 'Disable' : 'Enable'} strict mode
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        ) : null}
      </div>
    </div>
  );
};
