import React, { useState } from 'react';
import { ParentLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import {
  getLinkedStudents,
  getStrictModeSettings,
  sendStudentInvitation,
  linkStudentWithCode,
  unlinkStudent,
  toggleStrictMode,
} from '@/services/parentService';
import { UserPlus, Users, AlertCircle, Shield, BarChart3, LayoutDashboard, Unlink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { MobileParentChildren } from '@/components/parent/MobileParentChildren';

export default function ParentChildrenPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [inviteEmail, setInviteEmail] = useState('');
  const [linkingCode, setLinkingCode] = useState('');
  const [unlinkTarget, setUnlinkTarget] = useState<{ studentId: string; name: string } | null>(null);
  const [strictModeTarget, setStrictModeTarget] = useState<{ studentId: string; name: string } | null>(null);
  const { isMobile } = useResponsiveLayout();

  const { data: strictModeSettings } = useQuery({
    queryKey: ['parentStrictMode', profile?.id, strictModeTarget?.studentId],
    queryFn: () => getStrictModeSettings(profile!.id, strictModeTarget!.studentId),
    enabled: !!profile?.id && !!strictModeTarget?.studentId,
  });
  const strictModeEnabled = strictModeSettings?.strictModeEnabled ?? false;

  const { data: linkedStudents, isLoading, error } = useQuery({
    queryKey: ['parentLinkedStudents', profile?.id],
    queryFn: () => getLinkedStudents(profile?.id || ''),
    enabled: !!profile?.id,
  });

  const sendInvitationMutation = useMutation({
    mutationFn: (email: string) => sendStudentInvitation(profile!.id, email.trim()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parentLinkedStudents', profile?.id] });
      setInviteEmail('');
      toast.success('Invitation sent', { description: 'The linking code was sent to the student\'s email.' });
    },
    onError: (err: Error) => {
      toast.error('Invitation failed', { description: err.message });
    },
  });

  const linkWithCodeMutation = useMutation({
    mutationFn: (code: string) => linkStudentWithCode(profile!.id, code.trim()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parentLinkedStudents', profile?.id] });
      setLinkingCode('');
      toast.success('Child linked', { description: 'You can now monitor this child\'s activity.' });
    },
    onError: (err: Error) => {
      toast.error('Linking failed', { description: err.message });
    },
  });

  const unlinkMutation = useMutation({
    mutationFn: (studentId: string) => unlinkStudent(profile!.id, studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parentLinkedStudents', profile?.id] });
      queryClient.invalidateQueries({ queryKey: ['authenticityDashboard'] });
      setUnlinkTarget(null);
      toast.success('Child unlinked');
    },
    onError: (err: Error) => {
      toast.error('Could not unlink', { description: err.message });
    },
  });

  const toggleStrictMutation = useMutation({
    mutationFn: ({ studentId, enabled }: { studentId: string; enabled: boolean }) =>
      toggleStrictMode(profile!.id, studentId, enabled),
    onSuccess: (_, { enabled }) => {
      queryClient.invalidateQueries({ queryKey: ['parentLinkedStudents', profile?.id] });
      queryClient.invalidateQueries({ queryKey: ['authenticityDashboard'] });
      setStrictModeTarget(null);
      toast.success(enabled ? 'Strict mode enabled' : 'Strict mode disabled');
    },
    onError: (err: Error) => {
      toast.error('Update failed', { description: err.message });
    },
  });

  const handleSendInvitation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) {
      toast.error('Enter the child\'s email address');
      return;
    }
    sendInvitationMutation.mutate(inviteEmail);
  };

  const handleLinkWithCode = (e: React.FormEvent) => {
    e.preventDefault();
    const code = linkingCode.replace(/\D/g, '');
    if (code.length !== 6) {
      toast.error('Enter the 6-digit code from the invitation email');
      return;
    }
    linkWithCodeMutation.mutate(code);
  };

  if (isMobile) {
    return (
      <ParentLayout>
        <MobileParentChildren />
      </ParentLayout>
    );
  }

  if (isLoading) {
    return (
      <ParentLayout>
        <div className="space-y-6 p-4 md:p-6">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </ParentLayout>
    );
  }

  if (error) {
    return (
      <ParentLayout>
        <div className="flex items-center justify-center h-64 p-4 md:p-6">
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
          <h1 className="text-3xl font-bold">My Children</h1>
          <p className="text-muted-foreground mt-2">
            Link your child&apos;s account to monitor their learning and chat activity
          </p>
        </div>

        {/* Link new child: Send invitation + Enter code */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Link a child
            </CardTitle>
            <CardDescription>
              Send an invitation to your child&apos;s email, or enter a linking code if you already have one.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleSendInvitation} className="space-y-3">
              <Label htmlFor="invite-email">Send invitation to child&apos;s email</Label>
              <div className="flex gap-2">
                <Input
                  id="invite-email"
                  type="email"
                  placeholder="child@email.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" disabled={sendInvitationMutation.isPending}>
                  {sendInvitationMutation.isPending ? 'Sending…' : 'Send invitation'}
                </Button>
              </div>
            </form>
            <form onSubmit={handleLinkWithCode} className="space-y-3">
              <Label htmlFor="linking-code">Or enter linking code</Label>
              <div className="flex gap-2">
                <Input
                  id="linking-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  value={linkingCode}
                  onChange={(e) => setLinkingCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-32 font-mono text-lg"
                />
                <Button type="submit" disabled={linkWithCodeMutation.isPending}>
                  {linkWithCodeMutation.isPending ? 'Linking…' : 'Link with code'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Linked children list */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Linked children
            </CardTitle>
            <CardDescription>
              {linkedStudents && linkedStudents.length > 0
                ? `${linkedStudents.length} child${linkedStudents.length !== 1 ? 'ren' : ''} linked`
                : 'No children linked yet'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {linkedStudents && linkedStudents.length > 0 ? (
              <div className="space-y-4">
                {linkedStudents.map((link) => (
                  <div
                    key={link.studentId}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border bg-card"
                  >
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">{link.studentName || 'Child'}</h3>
                      <p className="text-sm text-muted-foreground truncate">{link.studentEmail}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/parent/child/${link.studentId}`)}
                        className="gap-1.5"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Child dashboard
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/parent/chat-monitoring?studentId=${link.studentId}`)}
                        className="gap-1.5"
                      >
                        <BarChart3 className="h-4 w-4" />
                        Chat monitoring
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setStrictModeTarget({
                          studentId: link.studentId,
                          name: link.studentName || link.studentEmail || 'Child',
                        })}
                        className="gap-1.5"
                      >
                        <Shield className="h-4 w-4" />
                        Strict mode
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5"
                        onClick={() => setUnlinkTarget({
                          studentId: link.studentId,
                          name: link.studentName || link.studentEmail || 'Child',
                        })}
                      >
                        <Unlink className="h-4 w-4" />
                        Unlink
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-4">
                Use the form above to send an invitation or enter a linking code.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Unlink confirmation */}
      <AlertDialog open={!!unlinkTarget} onOpenChange={(open) => !open && setUnlinkTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unlink child?</AlertDialogTitle>
            <AlertDialogDescription>
              You will no longer see {unlinkTarget?.name}&apos;s activity. You can link again later with a new invitation.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => unlinkTarget && unlinkMutation.mutate(unlinkTarget.studentId)}
            >
              Unlink
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Strict mode confirmation */}
      <AlertDialog open={!!strictModeTarget} onOpenChange={(open) => !open && setStrictModeTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Strict mode</AlertDialogTitle>
            <AlertDialogDescription>
              {strictModeEnabled
                ? `Strict mode is currently on for ${strictModeTarget?.name}. Disable to allow longer AI responses and fewer checkpoints.`
                : `When enabled for ${strictModeTarget?.name}, the AI chat will use shorter responses and more frequent checkpoints. You can change this anytime from Chat Monitoring.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (strictModeTarget) {
                  toggleStrictMutation.mutate({
                    studentId: strictModeTarget.studentId,
                    enabled: !strictModeEnabled,
                  });
                }
              }}
            >
              {strictModeEnabled ? 'Disable' : 'Enable'} strict mode
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ParentLayout>
  );
}
