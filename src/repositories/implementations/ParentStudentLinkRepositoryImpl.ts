import { ParentStudentLinkRepository } from '../interfaces/ParentStudentLinkRepository';
import { ParentStudentLink } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of ParentStudentLinkRepository
 * Handles all database operations related to parent-student links
 */
export class ParentStudentLinkRepositoryImpl implements ParentStudentLinkRepository {
  /**
   * Get a link by ID
   */
  async getLinkById(linkId: string): Promise<ParentStudentLink | null> {
    try {
      const { data, error } = await supabase
        .from('parent_student_link')
        .select('*')
        .eq('id', linkId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        console.error('[ParentStudentLinkRepository] Error retrieving link:', error);
        throw error;
      }

      return data as ParentStudentLink;
    } catch (error) {
      console.error('[ParentStudentLinkRepository] Error retrieving link:', error);
      throw error;
    }
  }

  /**
   * Get all links for a parent
   */
  async getLinksByParentId(parentId: string): Promise<ParentStudentLink[]> {
    try {
      const { data, error } = await supabase
        .from('parent_student_link')
        .select('*')
        .eq('parent_id', parentId)
        .order('linked_at', { ascending: false });

      if (error) {
        console.error('[ParentStudentLinkRepository] Error retrieving links:', error);
        throw error;
      }

      return (data || []) as ParentStudentLink[];
    } catch (error) {
      console.error('[ParentStudentLinkRepository] Error retrieving links:', error);
      throw error;
    }
  }

  /**
   * Get all links for a student
   */
  async getLinksByStudentId(studentId: string): Promise<ParentStudentLink[]> {
    try {
      const { data, error } = await supabase
        .from('parent_student_link')
        .select('*')
        .eq('student_id', studentId)
        .order('linked_at', { ascending: false });

      if (error) {
        console.error('[ParentStudentLinkRepository] Error retrieving links:', error);
        throw error;
      }

      return (data || []) as ParentStudentLink[];
    } catch (error) {
      console.error('[ParentStudentLinkRepository] Error retrieving links:', error);
      throw error;
    }
  }

  /**
   * Check if a parent-student link exists
   */
  async getLinkByParentAndStudent(parentId: string, studentId: string): Promise<ParentStudentLink | null> {
    try {
      const { data, error } = await supabase
        .from('parent_student_link')
        .select('*')
        .eq('parent_id', parentId)
        .eq('student_id', studentId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        console.error('[ParentStudentLinkRepository] Error retrieving link:', error);
        throw error;
      }

      return data as ParentStudentLink;
    } catch (error) {
      console.error('[ParentStudentLinkRepository] Error retrieving link:', error);
      throw error;
    }
  }

  /**
   * Create a new link
   */
  async createLink(link: Partial<ParentStudentLink>): Promise<ParentStudentLink> {
    try {
      const now = new Date().toISOString();
      const linkData: Partial<ParentStudentLink> = {
        ...link,
        linked_at: link.linked_at || now,
        created_at: now,
        updated_at: now,
      };

      const { data, error } = await supabase
        .from('parent_student_link')
        .insert(linkData)
        .select()
        .single();

      if (error) {
        console.error('[ParentStudentLinkRepository] Error creating link:', error);
        throw error;
      }

      return data as ParentStudentLink;
    } catch (error) {
      console.error('[ParentStudentLinkRepository] Error creating link:', error);
      throw error;
    }
  }

  /**
   * Delete a link
   */
  async deleteLink(linkId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('parent_student_link')
        .delete()
        .eq('id', linkId);

      if (error) {
        console.error('[ParentStudentLinkRepository] Error deleting link:', error);
        throw error;
      }
    } catch (error) {
      console.error('[ParentStudentLinkRepository] Error deleting link:', error);
      throw error;
    }
  }

  /**
   * Delete a link by parent and student IDs
   */
  async deleteLinkByParentAndStudent(parentId: string, studentId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('parent_student_link')
        .delete()
        .eq('parent_id', parentId)
        .eq('student_id', studentId);

      if (error) {
        console.error('[ParentStudentLinkRepository] Error deleting link:', error);
        throw error;
      }
    } catch (error) {
      console.error('[ParentStudentLinkRepository] Error deleting link:', error);
      throw error;
    }
  }
}

// Create a singleton instance for the application
export const parentStudentLinkRepository = new ParentStudentLinkRepositoryImpl();


