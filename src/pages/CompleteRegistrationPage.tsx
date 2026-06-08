import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useCompleteStudentRegistration, useCompleteParentRegistration } from '@/hooks/useRegistration';
import { PENDING_REGISTRATION_KEY } from '@/pages/StudentRegistrationPage';
import { PENDING_PARENT_REGISTRATION_KEY } from '@/pages/parent/ParentRegistrationPage';
import type { UICompleteStudentRegistrationRequest, UICompleteParentRegistrationRequest } from '@/lib/types/uiModels';

export default function CompleteRegistrationPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading, refetchProfile } = useAuth();
  const completeStudentRegistrationMutation = useCompleteStudentRegistration();
  const completeParentRegistrationMutation = useCompleteParentRegistration();
  const [status, setStatus] = useState<'idle' | 'completing' | 'done' | 'missing'>('idle');
  const completedRef = useRef(false);

  useEffect(() => {
    // #region agent log
    const log = (message: string, data: Record<string, unknown>) => {
      fetch('http://127.0.0.1:7242/ingest/c667bb2a-2a7c-4048-8704-3bca08125ab9', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'CompleteRegistrationPage.tsx:effect', message, data, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'H1' }), }).catch(() => {});
    };
    // #endregion
    if (authLoading) return;
    if (!user) {
      log('redirect_no_user', { reason: 'no_user' });
      navigate('/login', { replace: true });
      return;
    }
    const isStudentProfileComplete =
      profile?.role === 'student' &&
      profile?.first_name != null &&
      String(profile.first_name).trim() !== '' &&
      profile?.grade != null;
    if (profile && (profile.role !== 'student' || isStudentProfileComplete)) {
      log('redirect_has_profile', { hasProfile: true, profileId: profile.id, hasFirstName: !!profile.first_name, hasGrade: profile.grade != null, isStudentComplete: isStudentProfileComplete, runId: 'post-fix' });
      navigate('/dashboard', { replace: true });
      return;
    }
    if (profile && profile.role === 'student' && !isStudentProfileComplete) {
      log('skip_redirect_incomplete_student', { profileId: profile.id, runId: 'post-fix' });
    }
    if (completedRef.current) return;
    const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
    const signupType = typeof meta.signupType === 'string' ? meta.signupType : undefined;
    const isParentSignup = signupType === 'parent' || meta.role === 'parent';

    if (isParentSignup) {
      let parentPayload: UICompleteParentRegistrationRequest | null = null;
      const rawParent = sessionStorage.getItem(PENDING_PARENT_REGISTRATION_KEY);
      if (rawParent) {
        try {
          parentPayload = JSON.parse(rawParent) as UICompleteParentRegistrationRequest;
        } catch {
          log('missing_parent_payload', { rawLength: rawParent?.length ?? 0, reason: 'parse_failed' });
        }
      }
      if (!parentPayload) {
        const firstName = meta.first_name ? String(meta.first_name).trim() : '';
        const lastName = meta.last_name ? String(meta.last_name).trim() : '';
        if (firstName && lastName) {
          parentPayload = { first_name: firstName, last_name: lastName };
        }
      }
      if (!parentPayload || !parentPayload.first_name || !parentPayload.last_name) {
        log('missing_parent_payload', { reason: 'no_sessionStorage_or_metadata' });
        setStatus('missing');
        return;
      }
      log('calling_complete_parent_registration', { payloadKeys: Object.keys(parentPayload), runId: 'post-fix' });
      completedRef.current = true;
      setStatus('completing');
      completeParentRegistrationMutation.mutateAsync(parentPayload)
        .then(async (result) => {
          sessionStorage.removeItem(PENDING_PARENT_REGISTRATION_KEY);
          await supabase.auth.updateUser({
            data: {
              signupType: null,
              first_name: null,
              last_name: null,
            }
          }).catch(() => {});
          setStatus('done');
          toast.success('Registration complete', { description: result.message });
          await refetchProfile();
          navigate('/dashboard', { replace: true });
        })
        .catch((err) => {
          setStatus('idle');
          toast.error('Could not complete registration', { description: (err as Error).message });
        });
      return;
    }

    let payload: UICompleteStudentRegistrationRequest | null = null;
    const raw = sessionStorage.getItem(PENDING_REGISTRATION_KEY);
    if (raw) {
      try {
        payload = JSON.parse(raw) as UICompleteStudentRegistrationRequest;
      } catch {
        log('missing_payload', { rawLength: raw?.length ?? 0, reason: 'parse_failed' });
        setStatus('missing');
        return;
      }
    }
    if (!payload && user?.user_metadata) {
      if (meta.signupType && meta.first_name != null && meta.last_name != null && meta.grade != null) {
        payload = {
          signupType: meta.signupType as 'b2c' | 'b2b2c',
          first_name: String(meta.first_name ?? '').trim(),
          last_name: String(meta.last_name ?? '').trim(),
          grade: Number(meta.grade),
          ...(meta.board_id != null && { board_id: String(meta.board_id) }),
          ...(meta.school_id != null && { school_id: String(meta.school_id) }),
          ...(meta.school_display_name != null && meta.school_display_name !== '' && { school_display_name: String(meta.school_display_name) }),
          ...(meta.school_display_address != null && meta.school_display_address !== '' && { school_display_address: String(meta.school_display_address) })
        };
        if (payload.first_name && payload.last_name && payload.grade >= 1 && payload.grade <= 12) {
          log('payload_from_metadata', { source: 'user_metadata', payloadKeys: Object.keys(payload) });
        } else {
          payload = null;
        }
      }
    }
    if (!payload || !payload.first_name || !payload.last_name || payload.grade == null || payload.grade < 1 || payload.grade > 12) {
      log('missing_payload', { rawLength: raw?.length ?? 0, reason: payload ? 'invalid_from_metadata' : 'no_sessionStorage_or_metadata' });
      setStatus('missing');
      return;
    }
    // #region agent log
    log('calling_complete_registration', { payloadKeys: Object.keys(payload), hasFirst: 'first_name' in payload, hasGrade: 'grade' in payload, runId: 'post-fix' });
    // #endregion
    completedRef.current = true;
    setStatus('completing');
    completeStudentRegistrationMutation.mutateAsync(payload)
      .then(async (result) => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/c667bb2a-2a7c-4048-8704-3bca08125ab9', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'CompleteRegistrationPage.tsx:success', message: 'complete_registration_success', data: { success: result.success, pendingApproval: result.pendingApproval, runId: 'post-fix' }, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'H4' }), }).catch(() => {});
        // #endregion
        sessionStorage.removeItem(PENDING_REGISTRATION_KEY);
        supabase.auth.updateUser({ data: { signupType: null, first_name: null, last_name: null, grade: null, board_id: null, school_id: null, school_display_name: null, school_display_address: null } }).catch(() => {});
        setStatus('done');
        if (result.pendingApproval) {
          toast.success('Request submitted', { description: result.message });
        } else {
          toast.success('Registration complete', { description: result.message });
        }
        await refetchProfile();
        navigate('/dashboard', { replace: true });
      })
      .catch((err) => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/c667bb2a-2a7c-4048-8704-3bca08125ab9', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'CompleteRegistrationPage.tsx:error', message: 'complete_registration_error', data: { errorMessage: (err as Error).message }, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'H3' }), }).catch(() => {});
        // #endregion
        setStatus('idle');
        toast.error('Could not complete registration', { description: (err as Error).message });
      });
  }, [user, profile, authLoading, navigate]);

  if (authLoading || status === 'completing' || status === 'done') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/10">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Completing your registration</CardTitle>
            <CardDescription>Please wait...</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (status === 'missing') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/10 p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Complete registration</CardTitle>
            <CardDescription>We could not find your registration details. Please sign up again from the registration page.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => navigate('/register', { replace: true })}>Go to registration</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/10">
      <div className="text-center">Loading...</div>
    </div>
  );
}
