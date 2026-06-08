import { studentRegistrationRequestRepository } from '@/repositories/implementations/StudentRegistrationRequestRepositoryImpl';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import { profileRepository } from '@/repositories/implementations/ProfileRepositoryImpl';
import { mapDbStudentRegistrationRequestToUI } from '@/lib/utils/dataMappers';
import type { UIStudentRegistrationRequest } from '@/lib/types/uiModels';

const SUPABASE_FUNCTIONS_URL = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '') + '/functions/v1';

/**
 * Get pending student registration requests for a school (school admin queue).
 */
export async function getPendingRequestsForSchool(schoolId: string): Promise<UIStudentRegistrationRequest[]> {
  const rows = await studentRegistrationRequestRepository.getPendingBySchoolId(schoolId);
  const school = await schoolRepository.getSchoolById(schoolId);
  const schoolName = school?.title ?? null;
  return rows.map((row) => mapDbStudentRegistrationRequestToUI(row, schoolName));
}

/**
 * Approve a pending request: set profile school_id and grade, then mark request approved.
 */
export async function approveRequest(requestId: string, schoolAdminUserId: string): Promise<void> {
  const request = await studentRegistrationRequestRepository.getById(requestId);
  if (!request) throw new Error('Registration request not found');
  if (request.status !== 'pending') throw new Error('Request is not pending');
  if (!request.user_id) throw new Error('Request has no user to approve');

  await profileRepository.updateSchoolUser(request.user_id, {
    school_id: request.school_id,
    grade: request.requested_grade
  });
  await studentRegistrationRequestRepository.updateStatus(requestId, 'approved', schoolAdminUserId);
}

/**
 * Reject a pending request. Calls Edge Function to delete the user (service role);
 * then updates request status and keeps the row for audit.
 */
export async function rejectRequest(requestId: string, schoolAdminUserId: string): Promise<void> {
  const request = await studentRegistrationRequestRepository.getById(requestId);
  if (!request) throw new Error('Registration request not found');
  if (request.status !== 'pending') throw new Error('Request is not pending');

  const { data: { session } } = await (await import('@/lib/supabase')).supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');

  const response = await fetch(`${SUPABASE_FUNCTIONS_URL}/reject-student-request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
      'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || ''
    },
    body: JSON.stringify({ requestId })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error || `Reject failed: ${response.statusText}`);
  }
  // Edge Function already updated request status to rejected and deleted user
}
