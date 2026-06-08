import { RecommendationHistory } from '@/lib/types/dataModels';

/**
 * Repository interface for Recommendation History
 * Handles all database operations related to tracking recommendation interactions
 */
export interface RecommendationHistoryRepository {
  /**
   * Create a new recommendation history record
   */
  createHistory(history: Partial<RecommendationHistory>): Promise<RecommendationHistory>;
  
  /**
   * Track when a recommendation is shown to the user
   */
  trackShown(userId: string, recommendationId: string, context?: Record<string, any>): Promise<RecommendationHistory>;
  
  /**
   * Track when a recommendation is clicked
   */
  trackClicked(userId: string, recommendationId: string): Promise<void>;
  
  /**
   * Track when a recommendation is completed with outcome
   */
  trackCompleted(
    userId: string, 
    recommendationId: string, 
    outcome: {
      wasUseful?: boolean;
      feedback?: 'helpful' | 'not-helpful' | 'skip';
      completedSuccessfully: boolean;
    }
  ): Promise<void>;
  
  /**
   * Get recent recommendations for a user
   */
  getRecentRecommendations(userId: string, limit?: number): Promise<RecommendationHistory[]>;
  
  /**
   * Get recommendation history by user ID and recommendation ID
   */
  getRecommendationHistory(userId: string, recommendationId: string): Promise<RecommendationHistory | null>;
  
  /**
   * Get all recommendation history for a user
   */
  getHistoryByUserId(userId: string): Promise<RecommendationHistory[]>;
}
