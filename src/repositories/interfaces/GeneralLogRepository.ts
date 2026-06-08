import { GeneralLog } from '@/lib/types/dataModels';

/**
 * Repository interface for general log operations
 * Handles audit trail logging for all platform operations
 */
export interface GeneralLogRepository {
  /**
   * Create a new log entry
   * @param functionTopic - Identifier for the function/topic (e.g., "ModifyPublishedSubject")
   * @param message - Comma-separated values: who, when, what changed (Object, Field, old value, new value)
   * @param createdBy - User ID who created this log entry
   * @returns The created log entry
   */
  createLog(functionTopic: string, message: string, createdBy?: string): Promise<GeneralLog>;

  /**
   * Get logs by function topic
   * @param functionTopic - The function topic identifier
   * @param limit - Optional limit on number of results (default: 100)
   * @returns Array of log entries
   */
  getLogsByFunctionTopic(functionTopic: string, limit?: number): Promise<GeneralLog[]>;

  /**
   * Get logs by user who created them
   * @param userId - The user ID
   * @param limit - Optional limit on number of results (default: 100)
   * @returns Array of log entries
   */
  getLogsByCreatedBy(userId: string, limit?: number): Promise<GeneralLog[]>;

  /**
   * Get recent logs (all topics)
   * @param limit - Optional limit on number of results (default: 100)
   * @returns Array of log entries ordered by created_at descending
   */
  getRecentLogs(limit?: number): Promise<GeneralLog[]>;
}

