import { ChatMessageRepository } from '../interfaces/ChatMessageRepository';
import { StudentTopicRevisionChatMessages } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of ChatMessageRepository
 * Handles all database operations related to chat messages
 */
export class ChatMessageRepositoryImpl implements ChatMessageRepository {
  /**
   * Get chat history for a topic for a specific user
   * @param userId The user ID
   * @param topicId The topic ID
   * @returns The chat history
   */
  async getTopicChatHistory(
    userId: string, 
    topicId: string, 
  ): Promise<StudentTopicRevisionChatMessages[]> {
    try {
      const { data, error } = await supabase
        .from('student_topic_revision_chat_messages')
        .select('*')
        .eq('user_id', userId)
        .eq('topic_id', topicId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('[ChatMessageRepository] Error retrieving chat history:', error);
        throw error;
      }

      return data as StudentTopicRevisionChatMessages[];
    } catch (error) {
      console.error('[ChatMessageRepository] Error retrieving chat history:', error);
      throw error;
    }
  }

  /**
   * Save a chat message
   */
  async saveChatMessage(
    userId: string, 
    topicId: string, 
    isExamTopic: boolean,
    message: Partial<StudentTopicRevisionChatMessages>
  ): Promise<StudentTopicRevisionChatMessages> {
    try {
      const now = new Date().toISOString();
      const messageData: Partial<StudentTopicRevisionChatMessages> = {
        user_id: userId,
        topic_id: topicId,
        is_exam_topic: isExamTopic,
        ...message,
        created_at: now
      };

      const { data, error } = await supabase
        .from('student_topic_revision_chat_messages')
        .insert(messageData)
        .select()
        .single();

      if (error) {
        console.error('[ChatMessageRepository] Error saving chat message:', error);
        throw error;
      }

      return data as StudentTopicRevisionChatMessages;
    } catch (error) {
      console.error('[ChatMessageRepository] Error saving chat message:', error);
      throw error;
    }
  }
}

// Create a singleton instance for the application
export const chatMessageRepository = new ChatMessageRepositoryImpl();
