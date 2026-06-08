import { supabase } from '@/lib/supabase';
import { mapDbProfileToUiProfile } from '@/lib/utils/dataMappers';
import type {
  UICompleteStudentRegistrationRequest,
  UICompleteStudentRegistrationResult,
  UICompleteParentRegistrationRequest,
  UICompleteParentRegistrationResult,
  UIRegistrationOptions
} from '@/lib/types/uiModels';
import type { Profiles } from '@/lib/types/dataModels';

const SUPABASE_FUNCTIONS_URL = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '') + '/functions/v1';

/**
 * Fetch boards, schools (excluding Tattvik), and grades for registration forms.
 * No auth required (public Edge Function).
 */
export async function getRegistrationOptions(): Promise<UIRegistrationOptions> {
  const response = await fetch(`${SUPABASE_FUNCTIONS_URL}/get-registration-options`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || ''
    }
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error || `Failed to load options: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Call complete-student-registration Edge Function after email confirmation.
 * Requires the newly confirmed user's session.
 */
export async function completeStudentRegistration(
  request: UICompleteStudentRegistrationRequest
): Promise<UICompleteStudentRegistrationResult> {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/c667bb2a-2a7c-4048-8704-3bca08125ab9', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'studentRegistrationService.ts:completeStudentRegistration', message: 'service_called', data: { requestKeys: Object.keys(request) }, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'H3' }), }).catch(() => {});
  // #endregion
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${SUPABASE_FUNCTIONS_URL}/complete-student-registration`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
      'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || ''
    },
    body: JSON.stringify(request)
  });

  const data = await response.json().catch(() => ({}));

  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/c667bb2a-2a7c-4048-8704-3bca08125ab9', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'studentRegistrationService.ts:after_fetch', message: 'response_received', data: { status: response.status, ok: response.ok, hasError: !!(data as { error?: string }).error }, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'H4' }), }).catch(() => {});
  // #endregion
  if (!response.ok) {
    throw new Error((data as { error?: string }).error || `Registration failed: ${response.statusText}`);
  }

  const result = data as { success: boolean; profile?: Profiles; message: string; pendingApproval?: boolean };
  return {
    success: result.success,
    profile: result.profile ? mapDbProfileToUiProfile(result.profile) : undefined,
    message: result.message,
    pendingApproval: result.pendingApproval
  };
}

/**
 * Call complete-parent-registration Edge Function after email confirmation.
 * Requires the newly confirmed user's session.
 */
export async function completeParentRegistration(
  request: UICompleteParentRegistrationRequest
): Promise<UICompleteParentRegistrationResult> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${SUPABASE_FUNCTIONS_URL}/complete-parent-registration`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
      'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || ''
    },
    body: JSON.stringify(request)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error((data as { error?: string }).error || `Registration failed: ${response.statusText}`);
  }

  const result = data as { success: boolean; profile?: Profiles; message: string };
  return {
    success: result.success,
    profile: result.profile ? mapDbProfileToUiProfile(result.profile) : undefined,
    message: result.message
  };
}
