import { GeneralChatThreadRepository } from '../interfaces/GeneralChatThreadRepository';
import { StudentGeneralChatThread } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of GeneralChatThreadRepository
 * Handles all database operations related to chat threads
 */
export class GeneralChatThreadRepositoryImpl implements GeneralChatThreadRepository {
  /**
   * Get a thread by ID
   */
  async getThreadById(threadId: string): Promise<StudentGeneralChatThread | null> {
    try {
      const { data, error } = await supabase
        .from('student_general_chat_thread')
        .select('*')
        .eq('id', threadId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        console.error('[GeneralChatThreadRepository] Error retrieving thread:', error);
        throw error;
      }

      return data as StudentGeneralChatThread;
    } catch (error) {
      console.error('[GeneralChatThreadRepository] Error retrieving thread:', error);
      throw error;
    }
  }

  /**
   * Get all threads for a user
   */
  async getThreadsByUserId(userId: string, status?: 'active' | 'archived'): Promise<StudentGeneralChatThread[]> {
    try {
      let query = supabase
        .from('student_general_chat_thread')
        .select('*')
        .eq('user_id', userId);

      if (status) {
        query = query.eq('current_status', status);
      }

      const { data, error } = await query.order('updated_at', { ascending: false });

      if (error) {
        console.error('[GeneralChatThreadRepository] Error retrieving threads:', error);
        throw error;
      }

      return (data || []) as StudentGeneralChatThread[];
    } catch (error) {
      console.error('[GeneralChatThreadRepository] Error retrieving threads:', error);
      throw error;
    }
  }

  /**
   * Create a new thread
   */
  async createThread(thread: Partial<StudentGeneralChatThread>): Promise<StudentGeneralChatThread> {
    try {
      const now = new Date().toISOString();
      const threadData: Partial<StudentGeneralChatThread> = {
        ...thread,
        current_status: thread.current_status || 'active',
        authenticity_score: thread.authenticity_score ?? 100,
        created_at: now,
        updated_at: now,
      };

      const { data, error } = await supabase
        .from('student_general_chat_thread')
        .insert(threadData)
        .select()
        .single();

      if (error) {
        console.error('[GeneralChatThreadRepository] Error creating thread:', error);
        throw error;
      }

      return data as StudentGeneralChatThread;
    } catch (error) {
      console.error('[GeneralChatThreadRepository] Error creating thread:', error);
      throw error;
    }
  }

  /**
   * Update an existing thread
   */
  async updateThread(threadId: string, thread: Partial<StudentGeneralChatThread>): Promise<StudentGeneralChatThread> {
    try {
      const now = new Date().toISOString();
      const updateData: Partial<StudentGeneralChatThread> = {
        ...thread,
        updated_at: now,
      };

      const { data, error } = await supabase
        .from('student_general_chat_thread')
        .update(updateData)
        .eq('id', threadId)
        .select()
        .single();

      if (error) {
        console.error('[GeneralChatThreadRepository] Error updating thread:', error);
        throw error;
      }

      return data as StudentGeneralChatThread;
    } catch (error) {
      console.error('[GeneralChatThreadRepository] Error updating thread:', error);
      throw error;
    }
  }

  /**
   * Delete a thread
   */
  async deleteThread(threadId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('student_general_chat_thread')
        .delete()
        .eq('id', threadId);

      if (error) {
        console.error('[GeneralChatThreadRepository] Error deleting thread:', error);
        throw error;
      }
    } catch (error) {
      console.error('[GeneralChatThreadRepository] Error deleting thread:', error);
      throw error;
    }
  }

  /**
   * Archive a thread
   */
  async archiveThread(threadId: string): Promise<StudentGeneralChatThread> {
    return this.updateThread(threadId, { current_status: 'archived' });
  }

  /**
   * Unarchive a thread
   */
  async unarchiveThread(threadId: string): Promise<StudentGeneralChatThread> {
    return this.updateThread(threadId, { current_status: 'active' });
  }
}

// Create a singleton instance for the application
export const generalChatThreadRepository = new GeneralChatThreadRepositoryImpl();


