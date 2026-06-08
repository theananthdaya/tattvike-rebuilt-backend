import { StudentGeneralChatThread } from '@/lib/types/dataModels';

/**
 * Repository interface for general chat thread operations
 * Handles all database operations related to chat threads
 */
export interface GeneralChatThreadRepository {
  /**
   * Get a thread by ID
   * @param threadId The thread ID
   * @returns The thread or null if not found
   */
  getThreadById(threadId: string): Promise<StudentGeneralChatThread | null>;

  /**
   * Get all threads for a user
   * @param userId The user ID
   * @param status Optional status filter ('active' | 'archived')
   * @returns Array of threads
   */
  getThreadsByUserId(userId: string, status?: 'active' | 'archived'): Promise<StudentGeneralChatThread[]>;

  /**
   * Create a new thread
   * @param thread The thread data
   * @returns The created thread
   */
  createThread(thread: Partial<StudentGeneralChatThread>): Promise<StudentGeneralChatThread>;

  /**
   * Update an existing thread
   * @param threadId The thread ID
   * @param thread The thread data to update
   * @returns The updated thread
   */
  updateThread(threadId: string, thread: Partial<StudentGeneralChatThread>): Promise<StudentGeneralChatThread>;

  /**
   * Delete a thread
   * @param threadId The thread ID
   */
  deleteThread(threadId: string): Promise<void>;

  /**
   * Archive a thread
   * @param threadId The thread ID
   * @returns The archived thread
   */
  archiveThread(threadId: string): Promise<StudentGeneralChatThread>;

  /**
   * Unarchive a thread
   * @param threadId The thread ID
   * @returns The unarchived thread
   */
  unarchiveThread(threadId: string): Promise<StudentGeneralChatThread>;
}


