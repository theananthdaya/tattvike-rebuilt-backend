import { StudentTopicRevisionChatMessages } from '@/lib/types/dataModels';

/**
 * Interface for chat message repository
 */
export interface ChatMessageRepository {
  /**
   * Get chat history for a topic.
   * @param userId The user ID
   * @param topicId The topic ID can be a lesson topic or exam topic
   * @returns The chat history
   */
  getTopicChatHistory(userId: string, topicId: string): Promise<StudentTopicRevisionChatMessages[]>;
  
  /**
   * Save a chat message
   */
  saveChatMessage(
    userId: string, 
    topicId: string, 
    isExamTopic: boolean,
    message: Partial<StudentTopicRevisionChatMessages>
  ): Promise<StudentTopicRevisionChatMessages>;

  /**
   * Get chat history for a exam topic for a specific user
   */
  getTopicChatHistory(userId: string, topicId: string, examId?: string): Promise<StudentTopicRevisionChatMessages[]>;
}
