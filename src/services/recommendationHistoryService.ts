import { recommendationHistoryRepository } from '@/repositories/implementations/RecommendationHistoryRepositoryImpl';
import { RecommendationHistory } from '@/lib/types/dataModels';
import { LearningRecommendation } from './recommendationService';

/**
 * Service for tracking recommendation interactions and outcomes
 * Handles tracking when recommendations are shown, clicked, and completed
 */

export interface RecommendationOutcome {
  wasUseful?: boolean;
  feedback?: 'helpful' | 'not-helpful' | 'skip';
  completedSuccessfully: boolean;
}

/**
 * Track when a recommendation is shown to the user
 */
export async function trackRecommendationShown(
  userId: string,
  recommendation: LearningRecommendation,
  context?: {
    source?: 'ai' | 'rule-based';
    availableTime?: number;
    energyLevel?: 'high' | 'medium' | 'low';
    daysUntilExam?: number;
    [key: string]: any;
  }
): Promise<void> {
  try {
    const contextSnapshot = {
      source: context?.source || 'rule-based',
      availableTime: context?.availableTime,
      energyLevel: context?.energyLevel,
      daysUntilExam: context?.daysUntilExam,
      ...context,
    };

    await recommendationHistoryRepository.trackShown(
      userId,
      recommendation.id,
      contextSnapshot
    );
  } catch (error) {
    console.error('[recommendationHistoryService] Error tracking recommendation shown:', error);
    // Don't throw - tracking failures shouldn't break the app
  }
}

/**
 * Track when a recommendation is clicked
 */
export async function trackRecommendationClicked(
  userId: string,
  recommendationId: string
): Promise<void> {
  try {
    await recommendationHistoryRepository.trackClicked(userId, recommendationId);
  } catch (error) {
    console.error('[recommendationHistoryService] Error tracking recommendation clicked:', error);
    // Don't throw - tracking failures shouldn't break the app
  }
}

/**
 * Track when a recommendation is completed with outcome
 */
export async function trackRecommendationCompleted(
  userId: string,
  recommendationId: string,
  outcome: RecommendationOutcome
): Promise<void> {
  try {
    await recommendationHistoryRepository.trackCompleted(userId, recommendationId, outcome);
  } catch (error) {
    console.error('[recommendationHistoryService] Error tracking recommendation completed:', error);
    // Don't throw - tracking failures shouldn't break the app
  }
}

/**
 * Get recent recommendation history for a user
 */
export async function getRecentRecommendationHistory(
  userId: string,
  limit: number = 50
): Promise<RecommendationHistory[]> {
  try {
    return await recommendationHistoryRepository.getRecentRecommendations(userId, limit);
  } catch (error) {
    console.error('[recommendationHistoryService] Error getting recent recommendation history:', error);
    return [];
  }
}

/**
 * Get recommendation history for a specific recommendation
 */
export async function getRecommendationHistory(
  userId: string,
  recommendationId: string
): Promise<RecommendationHistory | null> {
  try {
    return await recommendationHistoryRepository.getRecommendationHistory(userId, recommendationId);
  } catch (error) {
    console.error('[recommendationHistoryService] Error getting recommendation history:', error);
    return null;
  }
}

/**
 * Get all recommendation history for a user
 */
export async function getAllRecommendationHistory(userId: string): Promise<RecommendationHistory[]> {
  try {
    return await recommendationHistoryRepository.getHistoryByUserId(userId);
  } catch (error) {
    console.error('[recommendationHistoryService] Error getting all recommendation history:', error);
    return [];
  }
}

/**
 * Get recommendation analytics for a user
 */
export async function getRecommendationAnalytics(userId: string): Promise<{
  totalShown: number;
  totalClicked: number;
  totalCompleted: number;
  clickThroughRate: number;
  completionRate: number;
  helpfulRate: number;
  aiVsRuleBased: {
    ai: { shown: number; clicked: number; completed: number };
    ruleBased: { shown: number; clicked: number; completed: number };
  };
}> {
  try {
    const history = await getAllRecommendationHistory(userId);
    
    const totalShown = history.length;
    const totalClicked = history.filter(h => h.clicked_at != null).length;
    const totalCompleted = history.filter(h => h.completed_at != null).length;
    const helpful = history.filter(h => h.was_useful === true).length;
    
    const clickThroughRate = totalShown > 0 ? (totalClicked / totalShown) * 100 : 0;
    const completionRate = totalClicked > 0 ? (totalCompleted / totalClicked) * 100 : 0;
    const helpfulRate = totalCompleted > 0 ? (helpful / totalCompleted) * 100 : 0;
    
    const aiHistory = history.filter(h => h.source === 'ai');
    const ruleBasedHistory = history.filter(h => h.source === 'rule-based');
    
    return {
      totalShown,
      totalClicked,
      totalCompleted,
      clickThroughRate: Math.round(clickThroughRate * 100) / 100,
      completionRate: Math.round(completionRate * 100) / 100,
      helpfulRate: Math.round(helpfulRate * 100) / 100,
      aiVsRuleBased: {
        ai: {
          shown: aiHistory.length,
          clicked: aiHistory.filter(h => h.clicked_at != null).length,
          completed: aiHistory.filter(h => h.completed_at != null).length,
        },
        ruleBased: {
          shown: ruleBasedHistory.length,
          clicked: ruleBasedHistory.filter(h => h.clicked_at != null).length,
          completed: ruleBasedHistory.filter(h => h.completed_at != null).length,
        },
      },
    };
  } catch (error) {
    console.error('[recommendationHistoryService] Error getting recommendation analytics:', error);
    return {
      totalShown: 0,
      totalClicked: 0,
      totalCompleted: 0,
      clickThroughRate: 0,
      completionRate: 0,
      helpfulRate: 0,
      aiVsRuleBased: {
        ai: { shown: 0, clicked: 0, completed: 0 },
        ruleBased: { shown: 0, clicked: 0, completed: 0 },
      },
    };
  }
}
