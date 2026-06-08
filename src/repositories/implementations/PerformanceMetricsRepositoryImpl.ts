import { PerformanceMetricsRepository } from '../interfaces/PerformanceMetricsRepository';
import { StudentPerformanceMetrics } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of PerformanceMetricsRepository
 * Handles all database operations related to student performance metrics
 */
export class PerformanceMetricsRepositoryImpl implements PerformanceMetricsRepository {
  
  /**
   * Get performance metrics by user ID and topic ID
   */
  async getMetricsByUserAndTopic(userId: string, topicId: string): Promise<StudentPerformanceMetrics | null> {
    try {
      const { data, error } = await supabase
        .from('student_performance_metrics')
        .select('*')
        .eq('user_id', userId)
        .eq('topic_id', topicId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows returned
          return null;
        }
        console.error('[PerformanceMetricsRepository] Error retrieving metrics by user and topic:', error);
        return null;
      }

      return data as StudentPerformanceMetrics;
    } catch (error) {
      console.error('[PerformanceMetricsRepository] Error retrieving metrics by user and topic:', error);
      return null;
    }
  }

  /**
   * Get all performance metrics for a user
   */
  async getMetricsByUserId(userId: string): Promise<StudentPerformanceMetrics[]> {
    try {
      const { data, error } = await supabase
        .from('student_performance_metrics')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('[PerformanceMetricsRepository] Error retrieving metrics by user ID:', error);
        return [];
      }

      return data as StudentPerformanceMetrics[];
    } catch (error) {
      console.error('[PerformanceMetricsRepository] Error retrieving metrics by user ID:', error);
      return [];
    }
  }

  /**
   * Get performance metrics by user ID and subject ID
   */
  async getMetricsByUserAndSubject(userId: string, subjectId: string): Promise<StudentPerformanceMetrics[]> {
    try {
      const { data, error } = await supabase
        .from('student_performance_metrics')
        .select('*')
        .eq('user_id', userId)
        .eq('subject_id', subjectId)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('[PerformanceMetricsRepository] Error retrieving metrics by user and subject:', error);
        return [];
      }

      return data as StudentPerformanceMetrics[];
    } catch (error) {
      console.error('[PerformanceMetricsRepository] Error retrieving metrics by user and subject:', error);
      return [];
    }
  }

  /**
   * Create or update performance metrics (upsert based on user_id + topic_id unique constraint)
   */
  async upsertMetrics(metrics: Partial<StudentPerformanceMetrics>): Promise<StudentPerformanceMetrics> {
    try {
      const now = new Date().toISOString();
      const metricsData: Partial<StudentPerformanceMetrics> = {
        ...metrics,
        updated_at: now,
      };

      // If topic_id is provided, use upsert with unique constraint
      if (metrics.user_id && metrics.topic_id) {
        const { data, error } = await supabase
          .from('student_performance_metrics')
          .upsert(metricsData, {
            onConflict: 'user_id,topic_id',
            ignoreDuplicates: false
          })
          .select()
          .single();

        if (error) {
          console.error('[PerformanceMetricsRepository] Error upserting metrics:', error);
          throw error;
        }

        return data as StudentPerformanceMetrics;
      } else {
        // If no topic_id, create new record
        const insertData: Partial<StudentPerformanceMetrics> = {
          ...metricsData,
          created_at: now,
        };

        const { data, error } = await supabase
          .from('student_performance_metrics')
          .insert(insertData)
          .select()
          .single();

        if (error) {
          console.error('[PerformanceMetricsRepository] Error creating metrics:', error);
          throw error;
        }

        return data as StudentPerformanceMetrics;
      }
    } catch (error) {
      console.error('[PerformanceMetricsRepository] Error upserting metrics:', error);
      throw error;
    }
  }

  /**
   * Update performance metrics by ID
   */
  async updateMetrics(metricsId: string, metrics: Partial<StudentPerformanceMetrics>): Promise<StudentPerformanceMetrics> {
    try {
      const now = new Date().toISOString();
      const updateData: Partial<StudentPerformanceMetrics> = {
        ...metrics,
        updated_at: now,
      };

      const { data, error } = await supabase
        .from('student_performance_metrics')
        .update(updateData)
        .eq('id', metricsId)
        .select()
        .single();

      if (error) {
        console.error('[PerformanceMetricsRepository] Error updating metrics:', error);
        throw error;
      }

      return data as StudentPerformanceMetrics;
    } catch (error) {
      console.error('[PerformanceMetricsRepository] Error updating metrics:', error);
      throw error;
    }
  }

  /**
   * Delete performance metrics by ID
   */
  async deleteMetrics(metricsId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('student_performance_metrics')
        .delete()
        .eq('id', metricsId);

      if (error) {
        console.error('[PerformanceMetricsRepository] Error deleting metrics:', error);
        throw error;
      }
    } catch (error) {
      console.error('[PerformanceMetricsRepository] Error deleting metrics:', error);
      throw error;
    }
  }

  /**
   * Get aggregated metrics for a user across all subjects
   */
  async getAggregatedMetricsByUserId(userId: string): Promise<{
    averageAccuracy: number;
    totalAttempts: number;
    averageExamScore: number;
    totalTimeSpent: number;
    topicsByMastery: Record<string, number>;
  } | null> {
    try {
      const allMetrics = await this.getMetricsByUserId(userId);
      
      if (allMetrics.length === 0) {
        return null;
      }

      // Calculate aggregations
      const metricsWithAccuracy = allMetrics.filter(m => m.practice_accuracy != null);
      const averageAccuracy = metricsWithAccuracy.length > 0
        ? metricsWithAccuracy.reduce((sum, m) => sum + (m.practice_accuracy || 0), 0) / metricsWithAccuracy.length
        : 0;

      const totalAttempts = allMetrics.reduce((sum, m) => sum + (m.practice_attempts || 0), 0);

      const metricsWithExamScore = allMetrics.filter(m => m.average_exam_score != null);
      const averageExamScore = metricsWithExamScore.length > 0
        ? metricsWithExamScore.reduce((sum, m) => sum + (m.average_exam_score || 0), 0) / metricsWithExamScore.length
        : 0;

      const totalTimeSpent = allMetrics.reduce((sum, m) => sum + (m.total_time_spent || 0), 0);

      // Count topics by mastery level
      const topicsByMastery: Record<string, number> = {
        'mastered': 0,
        'proficient': 0,
        'developing': 0,
        'needs-work': 0,
      };

      allMetrics.forEach(m => {
        if (m.mastery_level && topicsByMastery.hasOwnProperty(m.mastery_level)) {
          topicsByMastery[m.mastery_level]++;
        }
      });

      return {
        averageAccuracy: Math.round(averageAccuracy * 100) / 100,
        totalAttempts,
        averageExamScore: Math.round(averageExamScore * 100) / 100,
        totalTimeSpent,
        topicsByMastery,
      };
    } catch (error) {
      console.error('[PerformanceMetricsRepository] Error getting aggregated metrics:', error);
      return null;
    }
  }
}

// Create a singleton instance for the application
export const performanceMetricsRepository = new PerformanceMetricsRepositoryImpl();
