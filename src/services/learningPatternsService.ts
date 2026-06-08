import { learningPatternsRepository } from '@/repositories/implementations/LearningPatternsRepositoryImpl';
import { StudentLearningPatterns } from '@/lib/types/dataModels';
import { getUserPerformanceMetrics } from './performanceMetricsService';
import { getAllProgressForSubject } from './subjectService';

/**
 * Service for analyzing and managing student learning patterns
 * Handles calculation of learning velocity, preferences, and consistency scores
 */

export interface LearningPatternsAnalysis {
  learningVelocity: number; // Topics per week
  averageTimePerTopic: number; // minutes
  preferredStudyTimes: string[]; // Array of time strings
  subjectPreferences: Record<string, number>; // {subjectId: enjoymentScore}
  consistencyScore: number; // 0-100
  studyDaysPerWeek: number; // 0-7
  averageSessionDuration: number; // minutes
  difficultyAdaptationScore: number; // 0-10
}

/**
 * Analyze learning patterns for a user
 * Calculates velocity, preferences, consistency, etc.
 */
export async function analyzeLearningPatterns(userId: string): Promise<LearningPatternsAnalysis | null> {
  try {
    // Get existing patterns if available
    const existing = await learningPatternsRepository.getPatternsByUserId(userId);
    
    // Get performance metrics for calculations
    const performanceMetrics = await getUserPerformanceMetrics(userId);
    
    // Calculate learning velocity (topics per week)
    // This is a simplified calculation - in production, you'd analyze actual completion dates
    const totalTopics = performanceMetrics.length;
    const learningVelocity = totalTopics > 0 ? totalTopics / 4 : 0; // Assume 4 weeks of data
    
    // Calculate average time per topic
    const metricsWithTime = performanceMetrics.filter(m => m.average_time_per_topic != null);
    const averageTimePerTopic = metricsWithTime.length > 0
      ? Math.round(metricsWithTime.reduce((sum, m) => sum + (m.average_time_per_topic || 0), 0) / metricsWithTime.length)
      : 30; // Default 30 minutes
    
    // Calculate preferred study times (simplified - would analyze actual session times in production)
    const preferredStudyTimes = existing?.preferred_study_times || ['09:00:00', '14:00:00', '19:00:00'];
    
    // Calculate subject preferences (based on performance and engagement)
    const subjectPreferences: Record<string, number> = {};
    const subjectGroups = performanceMetrics.reduce((acc, m) => {
      if (m.subject_id) {
        if (!acc[m.subject_id]) acc[m.subject_id] = [];
        acc[m.subject_id].push(m);
      }
      return acc;
    }, {} as Record<string, typeof performanceMetrics>);
    
    Object.entries(subjectGroups).forEach(([subjectId, metrics]) => {
      const avgAccuracy = metrics.reduce((sum, m) => sum + (m.practice_accuracy || 0), 0) / metrics.length;
      const enjoymentScore = Math.min(10, Math.max(0, (avgAccuracy / 10) + 5)); // Scale 0-10
      subjectPreferences[subjectId] = Math.round(enjoymentScore * 10) / 10;
    });
    
    // Calculate consistency score (simplified - would analyze actual study patterns in production)
    const consistencyScore = existing?.consistency_score || 70; // Default 70
    
    // Calculate study days per week (simplified)
    const studyDaysPerWeek = existing?.study_days_per_week || 5; // Default 5
    
    // Calculate average session duration
    const metricsWithDuration = performanceMetrics.filter(m => m.total_time_spent != null);
    const averageSessionDuration = metricsWithDuration.length > 0
      ? Math.round(metricsWithDuration.reduce((sum, m) => sum + (m.total_time_spent || 0), 0) / metricsWithDuration.length)
      : 45; // Default 45 minutes
    
    // Calculate difficulty adaptation score (how well student handles difficult topics)
    const difficultTopics = performanceMetrics.filter(m => 
      m.practice_accuracy != null && m.practice_accuracy < 60
    );
    const adaptationScore = difficultTopics.length > 0
      ? Math.min(10, Math.max(0, 10 - (difficultTopics.length / performanceMetrics.length) * 10))
      : 8; // Default 8 if no difficult topics
    
    return {
      learningVelocity: Math.round(learningVelocity * 100) / 100,
      averageTimePerTopic,
      preferredStudyTimes,
      subjectPreferences,
      consistencyScore: Math.round(consistencyScore * 100) / 100,
      studyDaysPerWeek,
      averageSessionDuration,
      difficultyAdaptationScore: Math.round(adaptationScore * 10) / 10,
    };
  } catch (error) {
    console.error('[learningPatternsService] Error analyzing learning patterns:', error);
    return null;
  }
}

/**
 * Update learning patterns for a user (recalculate and save)
 */
export async function updateLearningPatterns(userId: string): Promise<StudentLearningPatterns | null> {
  try {
    const analysis = await analyzeLearningPatterns(userId);
    
    if (!analysis) {
      return null;
    }

    const patternsData: Partial<StudentLearningPatterns> = {
      user_id: userId,
      learning_velocity: analysis.learningVelocity,
      average_time_per_topic: analysis.averageTimePerTopic,
      preferred_study_times: analysis.preferredStudyTimes,
      subject_preferences: analysis.subjectPreferences,
      consistency_score: analysis.consistencyScore,
      study_days_per_week: analysis.studyDaysPerWeek,
      average_session_duration: analysis.averageSessionDuration,
      difficulty_adaptation_score: analysis.difficultyAdaptationScore,
      calculated_at: new Date().toISOString(),
    };

    return await learningPatternsRepository.upsertPatterns(patternsData);
  } catch (error) {
    console.error('[learningPatternsService] Error updating learning patterns:', error);
    return null;
  }
}

/**
 * Get learning patterns for a user
 */
export async function getLearningPatterns(userId: string): Promise<StudentLearningPatterns | null> {
  try {
    return await learningPatternsRepository.getPatternsByUserId(userId);
  } catch (error) {
    console.error('[learningPatternsService] Error getting learning patterns:', error);
    return null;
  }
}
