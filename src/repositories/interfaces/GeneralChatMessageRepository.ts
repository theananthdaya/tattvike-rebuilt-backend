import { StudentGeneralChatMessage } from '@/lib/types/dataModels';

/**
 * Repository interface for general chat message operations
 * Handles all database operations related to chat messages
 */
export interface GeneralChatMessageRepository {
  /**
   * Get all messages for a thread
   * @param threadId The thread ID
   * @returns Array of messages ordered by created_at
   */
  getMessagesByThreadId(threadId: string): Promise<StudentGeneralChatMessage[]>;

  /**
   * Get a message by ID
   * @param messageId The message ID
   * @returns The message or null if not found
   */
  getMessageById(messageId: string): Promise<StudentGeneralChatMessage | null>;

  /**
   * Create a new message
   * @param message The message data
   * @returns The created message
   */
  createMessage(message: Partial<StudentGeneralChatMessage>): Promise<StudentGeneralChatMessage>;

  /**
   * Update an existing message
   * @param messageId The message ID
   * @param message The message data to update
   * @returns The updated message
   */
  // updateMessage(messageId: string, message: Partial<StudentGeneralChatMessage>): Promise<StudentGeneralChatMessage>;

  /**
   * Delete a message
   * @param messageId The message ID
   */
  deleteMessage(messageId: string): Promise<void>;

  /**
   * Get the last N messages for a thread (for context)
   * @param threadId The thread ID
   * @param limit Number of messages to retrieve
   * @returns Array of messages
   */
  getLastMessages(threadId: string, limit: number): Promise<StudentGeneralChatMessage[]>;
}


