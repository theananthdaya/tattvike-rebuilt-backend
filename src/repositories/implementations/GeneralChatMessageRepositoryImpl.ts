import { GeneralChatMessageRepository } from '../interfaces/GeneralChatMessageRepository';
import { StudentGeneralChatMessage } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of GeneralChatMessageRepository
 * Handles all database operations related to chat messages
 */
export class GeneralChatMessageRepositoryImpl implements GeneralChatMessageRepository {
  /**
   * Get all messages for a thread
   */
  async getMessagesByThreadId(threadId: string): Promise<StudentGeneralChatMessage[]> {
    try {
      const { data, error } = await supabase
        .from('student_general_chat_message')
        .select('*')
        .eq('thread_id', threadId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('[GeneralChatMessageRepository] Error retrieving messages:', error);
        throw error;
      }

      return (data || []) as StudentGeneralChatMessage[];
    } catch (error) {
      console.error('[GeneralChatMessageRepository] Error retrieving messages:', error);
      throw error;
    }
  }

  /**
   * Get a message by ID
   */
  async getMessageById(messageId: string): Promise<StudentGeneralChatMessage | null> {
    try {
      const { data, error } = await supabase
        .from('student_general_chat_message')
        .select('*')
        .eq('id', messageId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        console.error('[GeneralChatMessageRepository] Error retrieving message:', error);
        throw error;
      }

      return data as StudentGeneralChatMessage;
    } catch (error) {
      console.error('[GeneralChatMessageRepository] Error retrieving message:', error);
      throw error;
    }
  }

  /**
   * Create a new message
   */
  async createMessage(message: Partial<StudentGeneralChatMessage>): Promise<StudentGeneralChatMessage> {
    try {
      const now = new Date().toISOString();
      const messageData: Partial<StudentGeneralChatMessage> = {
        ...message,
        created_at: now
     };

      const { data, error } = await supabase
        .from('student_general_chat_message')
        .insert(messageData)
        .select()
        .single();

      if (error) {
        console.error('[GeneralChatMessageRepository] Error creating message:', error);
        throw error;
      }

      return data as StudentGeneralChatMessage;
    } catch (error) {
      console.error('[GeneralChatMessageRepository] Error creating message:', error);
      throw error;
    }
  }

  /**
   * Update an existing message
   */
  // async updateMessage(messageId: string, message: Partial<StudentGeneralChatMessage>): Promise<StudentGeneralChatMessage> {
  //   try {
  //     const now = new Date().toISOString();
  //     const updateData: Partial<StudentGeneralChatMessage> = {
  //       ...message,
  //       updated_at: now,
  //     };

  //     const { data, error } = await supabase
  //       .from('student_general_chat_message')
  //       .update(updateData)
  //       .eq('id', messageId)
  //       .select()
  //       .single();

  //     if (error) {
  //       console.error('[GeneralChatMessageRepository] Error updating message:', error);
  //       throw error;
  //     }

  //     return data as StudentGeneralChatMessage;
  //   } catch (error) {
  //     console.error('[GeneralChatMessageRepository] Error updating message:', error);
  //     throw error;
  //   }
  // }

  /**
   * Delete a message
   */
  async deleteMessage(messageId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('student_general_chat_message')
        .delete()
        .eq('id', messageId);

      if (error) {
        console.error('[GeneralChatMessageRepository] Error deleting message:', error);
        throw error;
      }
    } catch (error) {
      console.error('[GeneralChatMessageRepository] Error deleting message:', error);
      throw error;
    }
  }

  /**
   * Get the last N messages for a thread (for context)
   */
  async getLastMessages(threadId: string, limit: number): Promise<StudentGeneralChatMessage[]> {
    try {
      const { data, error } = await supabase
        .from('student_general_chat_message')
        .select('*')
        .eq('thread_id', threadId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('[GeneralChatMessageRepository] Error retrieving last messages:', error);
        throw error;
      }

      // Reverse to get chronological order
      return ((data || []) as StudentGeneralChatMessage[]).reverse();
    } catch (error) {
      console.error('[GeneralChatMessageRepository] Error retrieving last messages:', error);
      throw error;
    }
  }
}

// Create a singleton instance for the application
export const generalChatMessageRepository = new GeneralChatMessageRepositoryImpl();


