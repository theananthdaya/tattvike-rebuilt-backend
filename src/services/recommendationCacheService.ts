import { recommendationDailyCacheRepository } from '@/repositories/implementations/RecommendationDailyCacheRepositoryImpl';
import { RecommendationDailyCache } from '@/lib/types/dataModels';
import { LearningRecommendation } from './recommendationService';

/**
 * Service for managing daily caching of recommendations
 * Handles checking cache, storing cache, and cache invalidation
 */

export interface DailyCacheStatus {
  hasCacheForToday: boolean;
  cachedRecommendations: LearningRecommendation[] | null;
  source: 'ai' | 'rule-based' | null;
  generatedAt: Date | null;
  generatedDate: string; // YYYY-MM-DD format
  generatedType: 'auto' | 'manual' | null;
  aiConfidence?: number | null;
  fallbackReason?: string | null;
}

/**
 * Check if recommendations were generated today for this user
 * Compares generated_date with CURRENT_DATE
 * Returns cached recommendations if date matches, null if needs generation
 */
export async function getDailyCachedRecommendations(
  userId: string
): Promise<DailyCacheStatus> {
  try {
    const cache = await recommendationDailyCacheRepository.getCacheByUserId(userId);
    
    if (!cache) {
      return {
        hasCacheForToday: false,
        cachedRecommendations: null,
        source: null,
        generatedAt: null,
        generatedDate: '',
        generatedType: null,
      };
    }
    
    // Check if cache is for today
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    const cacheDate = cache.generated_date;
    
    const hasCacheForToday = cacheDate === today;
    
    if (!hasCacheForToday) {
      // Cache exists but is for a different day
      return {
        hasCacheForToday: false,
        cachedRecommendations: null,
        source: null,
        generatedAt: null,
        generatedDate: cacheDate,
        generatedType: null,
      };
    }
    
    // Cache is valid for today - return it
    return {
      hasCacheForToday: true,
      cachedRecommendations: cache.recommendations as LearningRecommendation[],
      source: cache.source,
      generatedAt: cache.created_at ? new Date(cache.created_at) : null,
      generatedDate: cacheDate,
      generatedType: cache.generated_type,
      aiConfidence: cache.ai_confidence || null,
      fallbackReason: cache.fallback_reason || null,
    };
  } catch (error) {
    console.error('[recommendationCacheService] Error getting daily cached recommendations:', error);
    return {
      hasCacheForToday: false,
      cachedRecommendations: null,
      source: null,
      generatedAt: null,
      generatedDate: '',
      generatedType: null,
    };
  }
}

/**
 * Cache recommendations for the day
 * Always UPDATE existing row (or INSERT if first time)
 * Sets generated_date = CURRENT_DATE, generated_type = 'auto' or 'manual'
 */
export async function cacheDailyRecommendations(
  userId: string,
  recommendations: LearningRecommendation[],
  source: 'ai' | 'rule-based',
  generatedType: 'auto' | 'manual',
  metadata?: {
    aiConfidence?: number;
    fallbackReason?: string;
  }
): Promise<void> {
  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    
    const cacheData: Partial<RecommendationDailyCache> = {
      user_id: userId,
      recommendations: recommendations as any, // JSONB array
      source,
      generated_date: today,
      generated_type: generatedType,
      ai_confidence: metadata?.aiConfidence || null,
      fallback_reason: metadata?.fallbackReason || null,
      created_by: userId, // Always set to user_id
    };
    
    await recommendationDailyCacheRepository.upsertCache(cacheData);
  } catch (error) {
    console.error('[recommendationCacheService] Error caching daily recommendations:', error);
    throw error;
  }
}

/**
 * Invalidate today's cache (force regeneration)
 * Used for manual regenerate button
 * Actually deletes the cache row to force regeneration
 */
export async function invalidateDailyCache(userId: string): Promise<void> {
  try {
    await recommendationDailyCacheRepository.deleteCache(userId);
  } catch (error) {
    console.error('[recommendationCacheService] Error invalidating daily cache:', error);
    throw error;
  }
}
