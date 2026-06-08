import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { getStudentAuthenticityDashboard, getLinkedStudents, toggleStrictMode } from '@/services/parentService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
import { AuthenticityScoreBadge } from '@/components/chat/AuthenticityScoreBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, MessageSquare, Shield } from 'lucide-react';
import { formatChatTimestamp } from '@/lib/utils/dateUtils';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface AuthenticityDashboardProps {
  studentId?: string;
}

export const AuthenticityDashboard: React.FC<AuthenticityDashboardProps> = ({ studentId: initialStudentId }) => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedStudentId, setSelectedStudentId] = useState<string | undefined>(initialStudentId);
  const [showStrictModeDialog, setShowStrictModeDialog] = useState(false);

  // Get linked students
  const { data: linkedStudents, isLoading: isLoadingStudents } = useQuery({
    queryKey: ['parentLinkedStudents', profile?.id],
    queryFn: () => getLinkedStudents(profile?.id || ''),
    enabled: !!profile?.id,
  });

  // Get dashboard data for selected student
  const { data: dashboardData, isLoading: isLoadingDashboard } = useQuery({
    queryKey: ['authenticityDashboard', selectedStudentId],
    queryFn: () => getStudentAuthenticityDashboard(profile?.id || '', selectedStudentId!),
    enabled: !!selectedStudentId && !!profile?.id,
  });

  // Auto-select first student if none selected
  React.useEffect(() => {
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
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!linkedStudents || linkedStudents.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <AlertCircle className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No children linked</h3>
          <p className="text-muted-foreground mb-4">
            Link your child&apos;s account to view their authenticity dashboard
          </p>
          <Button onClick={() => navigate('/parent/children')}>
            Link Child
          </Button>
        </CardContent>
      </Card>
    );
  }

  const selectedStudent = linkedStudents.find(s => s.studentId === selectedStudentId);

  return (
    <div className="space-y-6">
      {/* Child selector */}
      <Card>
        <CardHeader>
          <CardTitle>Select child</CardTitle>
          <CardDescription>Choose a child to view their authenticity dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={selectedStudentId}
            onValueChange={setSelectedStudentId}
          >
            <SelectTrigger className="w-full md:w-[300px]">
              <SelectValue placeholder="Select a child" />
            </SelectTrigger>
            <SelectContent>
              {linkedStudents.map((student) => (
                <SelectItem key={student.studentId} value={student.studentId}>
                  {student.studentName || student.studentEmail || 'Child'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {isLoadingDashboard ? (
        <div className="space-y-6">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : dashboardData ? (
        <>
          {/* Overall Score Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Authenticity Score</CardTitle>
                  <CardDescription>
                    Overall score for {dashboardData.studentName}
                  </CardDescription>
                </div>
                <AuthenticityScoreBadge score={dashboardData.authenticityScore} size="lg" showLabel={true} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Score Visualization */}
                <div className="relative h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "h-full transition-all duration-500",
                      dashboardData.authenticityScore >= 80
                        ? "bg-green-500"
                        : dashboardData.authenticityScore >= 50
                        ? "bg-yellow-500"
                        : "bg-red-500"
                    )}
                    style={{ width: `${dashboardData.authenticityScore}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Score Range: 0-100</span>
                  <span className="font-medium">
                    {dashboardData.authenticityScore >= 80
                      ? "Excellent Engagement"
                      : dashboardData.authenticityScore >= 50
                      ? "Good Engagement"
                      : "Needs Improvement"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Strict Mode Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Strict Mode
              </CardTitle>
              <CardDescription>
                Control AI response length and checkpoint frequency
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">
                    {dashboardData.strictModeEnabled ? 'Enabled' : 'Disabled'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {dashboardData.strictModeEnabled
                      ? 'AI provides shorter responses and more frequent checkpoints'
                      : 'Normal AI assistance mode'}
                  </p>
                </div>
                <Button
                  variant={dashboardData.strictModeEnabled ? 'destructive' : 'default'}
                  onClick={() => setShowStrictModeDialog(true)}
                >
                  {dashboardData.strictModeEnabled ? 'Disable' : 'Enable'} Strict Mode
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          {dashboardData.recentActivity && dashboardData.recentActivity.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recent Chat Activity</CardTitle>
                <CardDescription>Latest conversations and their authenticity scores</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dashboardData.recentActivity.map((activity) => (
                    <div
                      key={activity.threadId}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
                      onClick={() => navigate(`/parent/thread-viewer/${activity.threadId}?studentId=${selectedStudentId}`)}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <MessageSquare className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <h4 className="font-medium truncate">{activity.threadTitle}</h4>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {formatChatTimestamp(new Date(activity.lastMessageAt))}
                        </p>
                      </div>
                      <AuthenticityScoreBadge score={activity.authenticityScore} size="sm" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* All Threads */}
          {dashboardData.threads && dashboardData.threads.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>All Chat Threads</CardTitle>
                <CardDescription>
                  {dashboardData.threads.length} total conversation{dashboardData.threads.length !== 1 ? 's' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {dashboardData.threads
                    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                    .map((thread) => (
                      <div
                        key={thread.id}
                        className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => navigate(`/parent/thread-viewer/${thread.id}?studentId=${selectedStudentId}`)}
                      >
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{thread.title || 'Untitled Chat'}</h4>
                          <p className="text-sm text-muted-foreground">
                            {formatChatTimestamp(new Date(thread.updatedAt))}
                          </p>
                        </div>
                        {thread.authenticityScore !== null && thread.authenticityScore !== undefined && (
                          <AuthenticityScoreBadge score={thread.authenticityScore} size="sm" />
                        )}
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Strict mode confirmation dialog */}
          <AlertDialog open={showStrictModeDialog} onOpenChange={setShowStrictModeDialog}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Strict mode</AlertDialogTitle>
                <AlertDialogDescription>
                  {dashboardData.strictModeEnabled
                    ? 'Turn off strict mode to allow longer AI responses and fewer checkpoints for this child.'
                    : 'Turn on strict mode for shorter AI responses and more frequent checkpoints. This applies to new conversations.'}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    toggleStrictMutation.mutate(!dashboardData.strictModeEnabled);
                  }}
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
  );
};


