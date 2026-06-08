import { ParentStudentInvitationRepository } from '../interfaces/ParentStudentInvitationRepository';
import { ParentStudentInvitation } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of ParentStudentInvitationRepository
 * Handles all database operations related to parent-student invitations
 */
export class ParentStudentInvitationRepositoryImpl implements ParentStudentInvitationRepository {
  /**
   * Get an invitation by ID
   */
  async getInvitationById(invitationId: string): Promise<ParentStudentInvitation | null> {
    try {
      const { data, error } = await supabase
        .from('parent_student_invitation')
        .select('*')
        .eq('id', invitationId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        console.error('[ParentStudentInvitationRepository] Error retrieving invitation:', error);
        throw error;
      }

      return data as ParentStudentInvitation;
    } catch (error) {
      console.error('[ParentStudentInvitationRepository] Error retrieving invitation:', error);
      throw error;
    }
  }

  /**
   * Get an invitation by linking code
   */
  async getInvitationByCode(linkingCode: string): Promise<ParentStudentInvitation | null> {
    try {
      const { data, error } = await supabase
        .from('parent_student_invitation')
        .select('*')
        .eq('linking_code', linkingCode)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        console.error('[ParentStudentInvitationRepository] Error retrieving invitation by code:', error);
        throw error;
      }

      return data as ParentStudentInvitation;
    } catch (error) {
      console.error('[ParentStudentInvitationRepository] Error retrieving invitation by code:', error);
      throw error;
    }
  }

  /**
   * Get all invitations for a parent
   */
  async getInvitationsByParentId(parentId: string): Promise<ParentStudentInvitation[]> {
    try {
      const { data, error } = await supabase
        .from('parent_student_invitation')
        .select('*')
        .eq('parent_id', parentId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[ParentStudentInvitationRepository] Error retrieving invitations:', error);
        throw error;
      }

      return (data || []) as ParentStudentInvitation[];
    } catch (error) {
      console.error('[ParentStudentInvitationRepository] Error retrieving invitations:', error);
      throw error;
    }
  }

  /**
   * Get active (unused, not expired) invitations for a parent
   */
  async getActiveInvitationsByParentId(parentId: string): Promise<ParentStudentInvitation[]> {
    try {
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from('parent_student_invitation')
        .select('*')
        .eq('parent_id', parentId)
        .is('used_at', null)
        .gt('expires_at', now)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[ParentStudentInvitationRepository] Error retrieving active invitations:', error);
        throw error;
      }

      return (data || []) as ParentStudentInvitation[];
    } catch (error) {
      console.error('[ParentStudentInvitationRepository] Error retrieving active invitations:', error);
      throw error;
    }
  }

  /**
   * Create a new invitation
   */
  async createInvitation(invitation: Partial<ParentStudentInvitation>): Promise<ParentStudentInvitation> {
    try {
      const now = new Date().toISOString();
      // Set expiration to 24 hours from now
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);

      const invitationData: Partial<ParentStudentInvitation> = {
        ...invitation,
        expires_at: invitation.expires_at || expiresAt.toISOString(),
        created_at: now,
        updated_at: now,
      };

      const { data, error } = await supabase
        .from('parent_student_invitation')
        .insert(invitationData)
        .select()
        .single();

      if (error) {
        console.error('[ParentStudentInvitationRepository] Error creating invitation:', error);
        throw error;
      }

      return data as ParentStudentInvitation;
    } catch (error) {
      console.error('[ParentStudentInvitationRepository] Error creating invitation:', error);
      throw error;
    }
  }

  /**
   * Mark an invitation as used
   */
  async markInvitationAsUsed(invitationId: string): Promise<ParentStudentInvitation> {
    try {
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from('parent_student_invitation')
        .update({ used_at: now, updated_at: now })
        .eq('id', invitationId)
        .select()
        .single();

      if (error) {
        console.error('[ParentStudentInvitationRepository] Error marking invitation as used:', error);
        throw error;
      }

      return data as ParentStudentInvitation;
    } catch (error) {
      console.error('[ParentStudentInvitationRepository] Error marking invitation as used:', error);
      throw error;
    }
  }

  /**
   * Delete an invitation
   */
  async deleteInvitation(invitationId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('parent_student_invitation')
        .delete()
        .eq('id', invitationId);

      if (error) {
        console.error('[ParentStudentInvitationRepository] Error deleting invitation:', error);
        throw error;
      }
    } catch (error) {
      console.error('[ParentStudentInvitationRepository] Error deleting invitation:', error);
      throw error;
    }
  }

  /**
   * Check if a code is valid (exists, not expired, not used)
   */
  async isValidCode(linkingCode: string): Promise<boolean> {
    try {
      const invitation = await this.getInvitationByCode(linkingCode);
      if (!invitation) {
        return false;
      }

      // Check if already used
      if (invitation.used_at) {
        return false;
      }

      // Check if expired
      const now = new Date();
      const expiresAt = new Date(invitation.expires_at);
      if (now > expiresAt) {
        return false;
      }

      return true;
    } catch (error) {
      console.error('[ParentStudentInvitationRepository] Error validating code:', error);
      return false;
    }
  }
}

// Create a singleton instance for the application
export const parentStudentInvitationRepository = new ParentStudentInvitationRepositoryImpl();


