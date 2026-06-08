import { profileRepository } from '@/repositories/implementations/ProfileRepositoryImpl';
import { mapDbProfileToUiProfile, mapUiProfileUpdateRequestToDbProfile } from '@/lib/utils/dataMappers';
import { UiProfile, UiProfileCreateRequest, UiProfileUpdateRequest } from '@/lib/types/uiModels';
import { Profiles } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

const SUPABASE_FUNCTIONS_URL = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '') + '/functions/v1';

export async function getProfile(userId: string): Promise<UiProfile | undefined> {
  const profile = await profileRepository.getProfile(userId);
  if (!profile) return undefined;
  return mapDbProfileToUiProfile(profile);
}

/**
 * Non-editable fields that are stripped from self-updates.
 * These can only be changed by admins or system processes.
 */
const NON_EDITABLE_FIELDS: (keyof Profiles)[] = ['username', 'school_id', 'grade', 'role', 'id', 'created_at', 'updated_at', 'created_by', 'updated_by'];

/**
 * Update editable profile fields for the current user (self-update).
 * Non-editable fields (username, school_id, grade, role) are automatically stripped.
 * Uses the existing UiProfileUpdateRequest → Profiles mapper.
 *
 * @param userId - The user's ID
 * @param request - Partial update request with only the fields to change
 * @returns The updated UiProfile
 */
export async function updateProfile(userId: string, request: Omit<UiProfileUpdateRequest, 'id'>): Promise<UiProfile> {
  const dbFields = mapUiProfileUpdateRequestToDbProfile({ ...request, id: userId });

  // Strip non-editable fields for safety
  for (const key of NON_EDITABLE_FIELDS) {
    delete dbFields[key];
  }

  const updated = await profileRepository.updateProfile(userId, dbFields);
  return mapDbProfileToUiProfile(updated);
}

/**
 * User Management - Unified service for all user creation
 * All user creation goes through the secure Edge Function with invitation flow
 */

/**
 * Edge Function response interface (internal - Edge Function returns Profiles)
 */
interface CreateUserResponse {
  success: boolean;
  user: Profiles; // Edge Function returns data model
  message: string;
}

/**
 * Create a new user via Edge Function (sends invitation email)
 * Role-based permissions:
 * - Platform Admin can create: platform_admin, platform_teacher, school_admin
 * - School Admin can create: school_teacher, student
 * 
 * The user will receive an invitation email with a link to set their password.
 * Admin never sees or knows the user's password.
 * 
 * @param request - UiProfileCreateRequest (UI model for creating profiles)
 * @returns UiProfile (UI model - invitation email sent)
 */
export async function createUser(request: UiProfileCreateRequest): Promise<UiProfile> {
  try {
    // Get current session for authorization
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${SUPABASE_FUNCTIONS_URL}/create-user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
        'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || ''
      },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `Failed to create user: ${response.statusText}`);
    }

    const data: CreateUserResponse = await response.json();
    
    // Map data model (Profiles) to UI model (UiProfile)
    return mapDbProfileToUiProfile(data.user);
  } catch (error) {
    console.error('[profileService] Error creating user:', error);
    throw error;
  }
}

/**
 * Check if current user needs to change password
 */
export async function checkPasswordChangeRequired(): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    // Check user metadata for must_change_password flag
    return user.user_metadata?.must_change_password === true;
  } catch (error) {
    console.error('[profileService] Error checking password change requirement:', error);
    return false;
  }
}

/**
 * Mark password as changed (remove must_change_password flag)
 */
export async function markPasswordChanged(): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Update user metadata to remove must_change_password flag
    const { error } = await supabase.auth.updateUser({
      data: {
        must_change_password: false
      }
    });

    if (error) {
      throw new Error(`Failed to update password status: ${error.message}`);
    }
  } catch (error) {
    console.error('[profileService] Error marking password as changed:', error);
    throw error;
  }
} 