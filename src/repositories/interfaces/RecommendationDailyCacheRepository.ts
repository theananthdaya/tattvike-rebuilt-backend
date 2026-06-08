import { RecommendationDailyCache } from '@/lib/types/dataModels';
import { LearningRecommendation } from '@/services/recommendationService';

/**
 * Repository interface for Recommendation Daily Cache
 * Handles all database operations related to daily caching of recommendations
 */
export interface RecommendationDailyCacheRepository {
  /**
   * Get cached recommendations for a user (check if generated_date matches current date)
   */
  getCacheByUserId(userId: string): Promise<RecommendationDailyCache | null>;
  
  /**
   * Upsert daily cache (always UPDATE existing row, or INSERT if first time)
   * One row per user - always UPDATE, never create multiple rows
   */
  upsertCache(cache: Partial<RecommendationDailyCache>): Promise<RecommendationDailyCache>;
  
  /**
   * Delete cache for a user (for manual invalidation if needed)
   */
  deleteCache(userId: string): Promise<void>;
}
