import { StudentPerformanceMetrics } from '@/lib/types/dataModels';

/**
 * Repository interface for Student Performance Metrics
 * Handles all database operations related to student performance tracking
 */
export interface PerformanceMetricsRepository {
  /**
   * Get performance metrics by user ID and topic ID
   */
  getMetricsByUserAndTopic(userId: string, topicId: string): Promise<StudentPerformanceMetrics | null>;
  
  /**
   * Get all performance metrics for a user
   */
  getMetricsByUserId(userId: string): Promise<StudentPerformanceMetrics[]>;
  
  /**
   * Get performance metrics by user ID and subject ID
   */
  getMetricsByUserAndSubject(userId: string, subjectId: string): Promise<StudentPerformanceMetrics[]>;
  
  /**
   * Create or update performance metrics (upsert based on user_id + topic_id unique constraint)
   */
  upsertMetrics(metrics: Partial<StudentPerformanceMetrics>): Promise<StudentPerformanceMetrics>;
  
  /**
   * Update performance metrics by ID
   */
  updateMetrics(metricsId: string, metrics: Partial<StudentPerformanceMetrics>): Promise<StudentPerformanceMetrics>;
  
  /**
   * Delete performance metrics by ID
   */
  deleteMetrics(metricsId: string): Promise<void>;
  
  /**
   * Get aggregated metrics for a user across all subjects
   */
  getAggregatedMetricsByUserId(userId: string): Promise<{
    averageAccuracy: number;
    totalAttempts: number;
    averageExamScore: number;
    totalTimeSpent: number;
    topicsByMastery: Record<string, number>;
  } | null>;
}
