import { ParentStudentInvitation } from '@/lib/types/dataModels';

/**
 * Repository interface for parent-student invitation operations
 * Handles all database operations related to invitations
 */
export interface ParentStudentInvitationRepository {
  /**
   * Get an invitation by ID
   * @param invitationId The invitation ID
   * @returns The invitation or null if not found
   */
  getInvitationById(invitationId: string): Promise<ParentStudentInvitation | null>;

  /**
   * Get an invitation by linking code
   * @param linkingCode The 6-digit linking code
   * @returns The invitation or null if not found
   */
  getInvitationByCode(linkingCode: string): Promise<ParentStudentInvitation | null>;

  /**
   * Get all invitations for a parent
   * @param parentId The parent ID
   * @returns Array of invitations
   */
  getInvitationsByParentId(parentId: string): Promise<ParentStudentInvitation[]>;

  /**
   * Get active (unused, not expired) invitations for a parent
   * @param parentId The parent ID
   * @returns Array of active invitations
   */
  getActiveInvitationsByParentId(parentId: string): Promise<ParentStudentInvitation[]>;

  /**
   * Create a new invitation
   * @param invitation The invitation data
   * @returns The created invitation
   */
  createInvitation(invitation: Partial<ParentStudentInvitation>): Promise<ParentStudentInvitation>;

  /**
   * Mark an invitation as used
   * @param invitationId The invitation ID
   * @returns The updated invitation
   */
  markInvitationAsUsed(invitationId: string): Promise<ParentStudentInvitation>;

  /**
   * Delete an invitation
   * @param invitationId The invitation ID
   */
  deleteInvitation(invitationId: string): Promise<void>;

  /**
   * Check if a code is valid (exists, not expired, not used)
   * @param linkingCode The 6-digit linking code
   * @returns True if code is valid, false otherwise
   */
  isValidCode(linkingCode: string): Promise<boolean>;
}


