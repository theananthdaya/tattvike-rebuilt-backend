import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getLinkedStudents,
  getStrictModeSettings,
  sendStudentInvitation,
  linkStudentWithCode,
  unlinkStudent,
  toggleStrictMode,
} from '@/services/parentService';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { UserPlus, Users, AlertCircle, Shield, BarChart3, LayoutDashboard, Unlink, ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

/**
 * Mobile-native My Children screen. Completely separate design from desktop:
 * full-screen layout, brand-gradient header, stacked forms, touch-friendly child cards.
 * Uses same services and mutations as desktop; only the UI is different.
 */
export const MobileParentChildren: React.FC = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [inviteEmail, setInviteEmail] = useState('');
  const [linkingCode, setLinkingCode] = useState('');
  const [unlinkTarget, setUnlinkTarget] = useState<{ studentId: string; name: string } | null>(null);
  const [strictModeTarget, setStrictModeTarget] = useState<{ studentId: string; name: string } | null>(null);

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

  if (isLoading) {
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
          <Skeleton className="h-6 w-32 bg-white/20 mb-2" />
          <Skeleton className="h-4 w-48 bg-white/20" />
        </div>
        <div className="px-4 pb-32 space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (error) {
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
          <h1 className="text-xl font-bold text-white">My Children</h1>
        </div>
        <div className="px-4 pb-32">
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
            <p className="text-sm text-red-600">Error loading children. Please try again.</p>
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
        <h1 className="text-xl font-bold text-white">My Children</h1>
        <p className="text-blue-100 text-sm mt-1">
          Link your child&apos;s account to monitor their learning and chat activity
        </p>
      </div>

      <div className="px-4 pb-32 space-y-6">
        {/* Link a child - stacked for mobile */}
        <section className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-4">
            <UserPlus className="h-5 w-5 text-blue-600" />
            Link a child
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Send an invitation to your child&apos;s email, or enter a 6-digit linking code.
          </p>

          <form onSubmit={handleSendInvitation} className="space-y-2 mb-4">
            <label htmlFor="mobile-invite-email" className="text-sm font-medium text-gray-700">
              Child&apos;s email
            </label>
            <div className="flex gap-2">
              <Input
                id="mobile-invite-email"
                type="email"
                placeholder="child@email.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" disabled={sendInvitationMutation.isPending} className="shrink-0">
                {sendInvitationMutation.isPending ? 'Sending…' : 'Send'}
              </Button>
            </div>
          </form>

          <form onSubmit={handleLinkWithCode} className="space-y-2">
            <label htmlFor="mobile-linking-code" className="text-sm font-medium text-gray-700">
              Or enter 6-digit code
            </label>
            <div className="flex gap-2">
              <Input
                id="mobile-linking-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={linkingCode}
                onChange={(e) => setLinkingCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-28 font-mono text-lg"
              />
              <Button type="submit" disabled={linkWithCodeMutation.isPending} className="shrink-0">
                {linkWithCodeMutation.isPending ? 'Linking…' : 'Link'}
              </Button>
            </div>
          </form>
        </section>

        {/* Linked children list */}
        <section>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            <Users className="h-4 w-4" />
            Linked children
          </h2>
          {linkedStudents && linkedStudents.length > 0 ? (
            <div className="space-y-3">
              {linkedStudents.map((link) => (
                <div
                  key={link.studentId}
                  className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
                >
                  <div className="mb-3">
                    <h3 className="font-semibold text-gray-900 truncate">{link.studentName || 'Child'}</h3>
                    <p className="text-xs text-gray-500 truncate">{link.studentEmail}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-10 gap-1.5"
                      onClick={() => navigate(`/parent/child/${link.studentId}`)}
                    >
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      Dashboard
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-10 gap-1.5"
                      onClick={() => navigate(`/parent/chat-monitoring?studentId=${link.studentId}`)}
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      Chat
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 h-10 gap-1.5"
                      onClick={() =>
                        setStrictModeTarget({
                          studentId: link.studentId,
                          name: link.studentName || link.studentEmail || 'Child',
                        })
                      }
                    >
                      <Shield className="h-3.5 w-3.5" />
                      Strict mode
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 h-10 gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() =>
                        setUnlinkTarget({
                          studentId: link.studentId,
                          name: link.studentName || link.studentEmail || 'Child',
                        })
                      }
                    >
                      <Unlink className="h-3.5 w-3.5" />
                      Unlink
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-6 text-center border border-gray-100">
              <p className="text-sm text-gray-500">
                Use the form above to send an invitation or enter a linking code.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Unlink confirmation */}
      <AlertDialog open={!!unlinkTarget} onOpenChange={(open) => !open && setUnlinkTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unlink child?</AlertDialogTitle>
            <AlertDialogDescription>
              You will no longer see {unlinkTarget?.name}&apos;s activity. You can link again later with a new
              invitation.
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
                ? `Strict mode is on for ${strictModeTarget?.name}. Disable to allow longer AI responses.`
                : `Enable for ${strictModeTarget?.name} to use shorter AI responses and more checkpoints.`}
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
    </div>
  );
};
