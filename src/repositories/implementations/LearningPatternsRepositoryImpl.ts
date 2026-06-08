import { LearningPatternsRepository } from '../interfaces/LearningPatternsRepository';
import { StudentLearningPatterns } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of LearningPatternsRepository
 * Handles all database operations related to student learning patterns
 */
export class LearningPatternsRepositoryImpl implements LearningPatternsRepository {
  
  /**
   * Get learning patterns by user ID (one row per user)
   */
  async getPatternsByUserId(userId: string): Promise<StudentLearningPatterns | null> {
    try {
      const { data, error } = await supabase
        .from('student_learning_patterns')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows returned
          return null;
        }
        console.error('[LearningPatternsRepository] Error retrieving patterns by user ID:', error);
        return null;
      }

      return data as StudentLearningPatterns;
    } catch (error) {
      console.error('[LearningPatternsRepository] Error retrieving patterns by user ID:', error);
      return null;
    }
  }

  /**
   * Create or update learning patterns (upsert based on user_id unique constraint)
   */
  async upsertPatterns(patterns: Partial<StudentLearningPatterns>): Promise<StudentLearningPatterns> {
    try {
      const now = new Date().toISOString();
      const patternsData: Partial<StudentLearningPatterns> = {
        ...patterns,
        updated_at: now,
        calculated_at: patterns.calculated_at || now,
      };

      // Upsert based on user_id unique constraint
      const { data, error } = await supabase
        .from('student_learning_patterns')
        .upsert(patternsData, {
          onConflict: 'user_id',
          ignoreDuplicates: false
        })
        .select()
        .single();

      if (error) {
        console.error('[LearningPatternsRepository] Error upserting patterns:', error);
        throw error;
      }

      return data as StudentLearningPatterns;
    } catch (error) {
      console.error('[LearningPatternsRepository] Error upserting patterns:', error);
      throw error;
    }
  }

  /**
   * Update learning patterns by user ID
   */
  async updatePatterns(userId: string, patterns: Partial<StudentLearningPatterns>): Promise<StudentLearningPatterns> {
    try {
      const now = new Date().toISOString();
      const updateData: Partial<StudentLearningPatterns> = {
        ...patterns,
        updated_at: now,
      };

      const { data, error } = await supabase
        .from('student_learning_patterns')
        .update(updateData)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        console.error('[LearningPatternsRepository] Error updating patterns:', error);
        throw error;
      }

      return data as StudentLearningPatterns;
    } catch (error) {
      console.error('[LearningPatternsRepository] Error updating patterns:', error);
      throw error;
    }
  }

  /**
   * Delete learning patterns by user ID
   */
  async deletePatterns(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('student_learning_patterns')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error('[LearningPatternsRepository] Error deleting patterns:', error);
        throw error;
      }
    } catch (error) {
      console.error('[LearningPatternsRepository] Error deleting patterns:', error);
      throw error;
    }
  }
}

// Create a singleton instance for the application
export const learningPatternsRepository = new LearningPatternsRepositoryImpl();
