import { ParentStudentLink } from '@/lib/types/dataModels';

/**
 * Repository interface for parent-student link operations
 * Handles all database operations related to parent-student links
 */
export interface ParentStudentLinkRepository {
  /**
   * Get a link by ID
   * @param linkId The link ID
   * @returns The link or null if not found
   */
  getLinkById(linkId: string): Promise<ParentStudentLink | null>;

  /**
   * Get all links for a parent
   * @param parentId The parent ID
   * @returns Array of links
   */
  getLinksByParentId(parentId: string): Promise<ParentStudentLink[]>;

  /**
   * Get all links for a student
   * @param studentId The student ID
   * @returns Array of links
   */
  getLinksByStudentId(studentId: string): Promise<ParentStudentLink[]>;

  /**
   * Check if a parent-student link exists
   * @param parentId The parent ID
   * @param studentId The student ID
   * @returns The link if exists, null otherwise
   */
  getLinkByParentAndStudent(parentId: string, studentId: string): Promise<ParentStudentLink | null>;

  /**
   * Create a new link
   * @param link The link data
   * @returns The created link
   */
  createLink(link: Partial<ParentStudentLink>): Promise<ParentStudentLink>;

  /**
   * Delete a link
   * @param linkId The link ID
   */
  deleteLink(linkId: string): Promise<void>;

  /**
   * Delete a link by parent and student IDs
   * @param parentId The parent ID
   * @param studentId The student ID
   */
  deleteLinkByParentAndStudent(parentId: string, studentId: string): Promise<void>;
}


