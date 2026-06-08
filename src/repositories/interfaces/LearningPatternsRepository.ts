import { StudentLearningPatterns } from '@/lib/types/dataModels';

/**
 * Repository interface for Student Learning Patterns
 * Handles all database operations related to student learning patterns and preferences
 */
export interface LearningPatternsRepository {
  /**
   * Get learning patterns by user ID (one row per user)
   */
  getPatternsByUserId(userId: string): Promise<StudentLearningPatterns | null>;
  
  /**
   * Create or update learning patterns (upsert based on user_id unique constraint)
   */
  upsertPatterns(patterns: Partial<StudentLearningPatterns>): Promise<StudentLearningPatterns>;
  
  /**
   * Update learning patterns by user ID
   */
  updatePatterns(userId: string, patterns: Partial<StudentLearningPatterns>): Promise<StudentLearningPatterns>;
  
  /**
   * Delete learning patterns by user ID
   */
  deletePatterns(userId: string): Promise<void>;
}
