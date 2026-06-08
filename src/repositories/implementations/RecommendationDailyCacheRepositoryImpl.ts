import { RecommendationDailyCacheRepository } from '../interfaces/RecommendationDailyCacheRepository';
import { RecommendationDailyCache } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of RecommendationDailyCacheRepository
 * Handles all database operations related to daily caching of recommendations
 */
export class RecommendationDailyCacheRepositoryImpl implements RecommendationDailyCacheRepository {
  
  /**
   * Get cached recommendations for a user (check if generated_date matches current date)
   */
  async getCacheByUserId(userId: string): Promise<RecommendationDailyCache | null> {
    try {
      const { data, error } = await supabase
        .from('recommendation_daily_cache')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows returned
          return null;
        }
        console.error('[RecommendationDailyCacheRepository] Error retrieving cache by user ID:', error);
        return null;
      }

      return data as RecommendationDailyCache;
    } catch (error) {
      console.error('[RecommendationDailyCacheRepository] Error retrieving cache by user ID:', error);
      return null;
    }
  }

  /**
   * Upsert daily cache (always UPDATE existing row, or INSERT if first time)
   * One row per user - always UPDATE, never create multiple rows
   */
  async upsertCache(cache: Partial<RecommendationDailyCache>): Promise<RecommendationDailyCache> {
    try {
      const now = new Date().toISOString();
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
      
      const cacheData: Partial<RecommendationDailyCache> = {
        ...cache,
        generated_date: cache.generated_date || today,
        updated_at: now,
        created_by: cache.created_by || cache.user_id, // Always set created_by to user_id
      };

      // Upsert based on user_id unique constraint
      // This ensures only one row per user - always UPDATE, never INSERT multiple rows
      const { data, error } = await supabase
        .from('recommendation_daily_cache')
        .upsert(cacheData, {
          onConflict: 'user_id',
          ignoreDuplicates: false
        })
        .select()
        .single();

      if (error) {
        console.error('[RecommendationDailyCacheRepository] Error upserting cache:', error);
        throw error;
      }

      return data as RecommendationDailyCache;
    } catch (error) {
      console.error('[RecommendationDailyCacheRepository] Error upserting cache:', error);
      throw error;
    }
  }

  /**
   * Delete cache for a user (for manual invalidation if needed)
   */
  async deleteCache(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('recommendation_daily_cache')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error('[RecommendationDailyCacheRepository] Error deleting cache:', error);
        throw error;
      }
    } catch (error) {
      console.error('[RecommendationDailyCacheRepository] Error deleting cache:', error);
      throw error;
    }
  }
}

// Create a singleton instance for the application
export const recommendationDailyCacheRepository = new RecommendationDailyCacheRepositoryImpl();
