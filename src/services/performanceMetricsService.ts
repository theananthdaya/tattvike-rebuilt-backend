import { performanceMetricsRepository } from '@/repositories/implementations/PerformanceMetricsRepositoryImpl';
import { StudentPerformanceMetrics } from '@/lib/types/dataModels';

/**
 * Service for managing student performance metrics
 * Handles calculation, aggregation, and updates of performance data
 */

export interface PerformanceMetricsSummary {
  averageAccuracy: number;
  totalAttempts: number;
  averageExamScore: number;
  totalTimeSpent: number;
  topicsByMastery: Record<string, number>;
}

export interface UpdateTopicPerformanceInput {
  practiceAccuracy?: number;
  practiceAttempts?: number;
  lastPracticeScore?: number;
  lastPracticeDate?: string;
  averageTimePerTopic?: number;
  totalTimeSpent?: number;
  masteryLevel?: 'mastered' | 'proficient' | 'developing' | 'needs-work';
  lastReviewedAt?: string;
}

/**
 * Get performance metrics for a user and topic
 */
export async function getTopicPerformanceMetrics(
  userId: string, 
  topicId: string
): Promise<StudentPerformanceMetrics | null> {
  try {
    return await performanceMetricsRepository.getMetricsByUserAndTopic(userId, topicId);
  } catch (error) {
    console.error('[performanceMetricsService] Error getting topic performance metrics:', error);
    return null;
  }
}

/**
 * Get all performance metrics for a user
 */
export async function getUserPerformanceMetrics(
  userId: string
): Promise<StudentPerformanceMetrics[]> {
  try {
    return await performanceMetricsRepository.getMetricsByUserId(userId);
  } catch (error) {
    console.error('[performanceMetricsService] Error getting user performance metrics:', error);
    return [];
  }
}

/**
 * Get performance metrics for a user and subject
 */
export async function getSubjectPerformanceMetrics(
  userId: string, 
  subjectId: string
): Promise<StudentPerformanceMetrics[]> {
  try {
    return await performanceMetricsRepository.getMetricsByUserAndSubject(userId, subjectId);
  } catch (error) {
    console.error('[performanceMetricsService] Error getting subject performance metrics:', error);
    return [];
  }
}

/**
 * Update topic performance metrics (create or update)
 */
export async function updateTopicPerformance(
  userId: string,
  topicId: string,
  subjectId: string,
  input: UpdateTopicPerformanceInput
): Promise<StudentPerformanceMetrics> {
  try {
    const metricsData: Partial<StudentPerformanceMetrics> = {
      user_id: userId,
      topic_id: topicId,
      subject_id: subjectId,
      ...input,
    };

    return await performanceMetricsRepository.upsertMetrics(metricsData);
  } catch (error) {
    console.error('[performanceMetricsService] Error updating topic performance:', error);
    throw error;
  }
}

/**
 * Update exam performance metrics
 */
export async function updateExamPerformance(
  userId: string,
  topicId: string,
  subjectId: string,
  score: number
): Promise<StudentPerformanceMetrics> {
  try {
    // Get existing metrics
    const existing = await performanceMetricsRepository.getMetricsByUserAndTopic(userId, topicId);
    
    // Calculate exam practice scores array
    const examScores = existing?.exam_practice_scores || [];
    examScores.push(score);
    
    // Calculate average
    const averageExamScore = examScores.reduce((sum, s) => sum + s, 0) / examScores.length;
    
    // Determine trend (simple: compare last 3 scores)
    let examReadinessTrend: 'improving' | 'stable' | 'declining' | null = null;
    if (examScores.length >= 3) {
      const recent = examScores.slice(-3);
      const first = recent[0];
      const last = recent[recent.length - 1];
      if (last > first + 5) examReadinessTrend = 'improving';
      else if (last < first - 5) examReadinessTrend = 'declining';
      else examReadinessTrend = 'stable';
    }

    const metricsData: Partial<StudentPerformanceMetrics> = {
      user_id: userId,
      topic_id: topicId,
      subject_id: subjectId,
      exam_practice_scores: examScores,
      average_exam_score: Math.round(averageExamScore * 100) / 100,
      exam_readiness_trend: examReadinessTrend,
    };

    return await performanceMetricsRepository.upsertMetrics(metricsData);
  } catch (error) {
    console.error('[performanceMetricsService] Error updating exam performance:', error);
    throw error;
  }
}

/**
 * Get aggregated performance metrics for a user
 */
export async function getAggregatedPerformanceMetrics(
  userId: string
): Promise<PerformanceMetricsSummary | null> {
  try {
    return await performanceMetricsRepository.getAggregatedMetricsByUserId(userId);
  } catch (error) {
    console.error('[performanceMetricsService] Error getting aggregated performance metrics:', error);
    return null;
  }
}

/**
 * Calculate and update mastery level for a topic based on performance
 */
export async function calculateMasteryLevel(
  userId: string,
  topicId: string,
  subjectId: string
): Promise<'mastered' | 'proficient' | 'developing' | 'needs-work'> {
  try {
    const metrics = await performanceMetricsRepository.getMetricsByUserAndTopic(userId, topicId);
    
    if (!metrics) {
      return 'needs-work';
    }

    const accuracy = metrics.practice_accuracy || 0;
    const attempts = metrics.practice_attempts || 0;
    const examScore = metrics.average_exam_score || 0;

    // Determine mastery level based on multiple factors
    if (accuracy >= 90 && attempts >= 3 && examScore >= 85) {
      return 'mastered';
    } else if (accuracy >= 75 && attempts >= 2 && examScore >= 70) {
      return 'proficient';
    } else if (accuracy >= 60 || attempts >= 1) {
      return 'developing';
    } else {
      return 'needs-work';
    }
  } catch (error) {
    console.error('[performanceMetricsService] Error calculating mastery level:', error);
    return 'needs-work';
  }
}
