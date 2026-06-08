import { RecommendationHistoryRepository } from '../interfaces/RecommendationHistoryRepository';
import { RecommendationHistory } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of RecommendationHistoryRepository
 * Handles all database operations related to recommendation history tracking
 */
export class RecommendationHistoryRepositoryImpl implements RecommendationHistoryRepository {
  
  /**
   * Create a new recommendation history record
   */
  async createHistory(history: Partial<RecommendationHistory>): Promise<RecommendationHistory> {
    try {
      const now = new Date().toISOString();
      const historyData: Partial<RecommendationHistory> = {
        ...history,
        shown_at: history.shown_at || now,
        created_at: now,
      };

      const { data, error } = await supabase
        .from('recommendation_history')
        .insert(historyData)
        .select()
        .single();

      if (error) {
        console.error('[RecommendationHistoryRepository] Error creating history:', error);
        throw error;
      }

      return data as RecommendationHistory;
    } catch (error) {
      console.error('[RecommendationHistoryRepository] Error creating history:', error);
      throw error;
    }
  }

  /**
   * Track when a recommendation is shown to the user
   */
  async trackShown(userId: string, recommendationId: string, context?: Record<string, any>): Promise<RecommendationHistory> {
    try {
      // Check if history already exists
      const existing = await this.getRecommendationHistory(userId, recommendationId);
      
      if (existing) {
        // Already tracked, return existing
        return existing;
      }

      // Create new history record
      const historyData: Partial<RecommendationHistory> = {
        user_id: userId,
        recommendation_id: recommendationId,
        shown_at: new Date().toISOString(),
        context_snapshot: context || null,
      };

      return await this.createHistory(historyData);
    } catch (error) {
      console.error('[RecommendationHistoryRepository] Error tracking shown:', error);
      throw error;
    }
  }

  /**
   * Track when a recommendation is clicked
   */
  async trackClicked(userId: string, recommendationId: string): Promise<void> {
    try {
      const now = new Date().toISOString();
      
      // First, try to find existing history
      const existing = await this.getRecommendationHistory(userId, recommendationId);
      
      if (existing) {
        // Update existing record
        const { error } = await supabase
          .from('recommendation_history')
          .update({ clicked_at: now })
          .eq('id', existing.id);

        if (error) {
          console.error('[RecommendationHistoryRepository] Error tracking clicked:', error);
          throw error;
        }
      } else {
        // Create new record with clicked_at
        await this.createHistory({
          user_id: userId,
          recommendation_id: recommendationId,
          shown_at: now,
          clicked_at: now,
        });
      }
    } catch (error) {
      console.error('[RecommendationHistoryRepository] Error tracking clicked:', error);
      throw error;
    }
  }

  /**
   * Track when a recommendation is completed with outcome
   */
  async trackCompleted(
    userId: string, 
    recommendationId: string, 
    outcome: {
      wasUseful?: boolean;
      feedback?: 'helpful' | 'not-helpful' | 'skip';
      completedSuccessfully: boolean;
    }
  ): Promise<void> {
    try {
      const now = new Date().toISOString();
      
      // Find existing history
      const existing = await this.getRecommendationHistory(userId, recommendationId);
      
      if (existing) {
        // Update existing record
        const updateData: Partial<RecommendationHistory> = {
          completed_at: outcome.completedSuccessfully ? now : null,
          was_useful: outcome.wasUseful ?? null,
          student_feedback: outcome.feedback || null,
        };

        const { error } = await supabase
          .from('recommendation_history')
          .update(updateData)
          .eq('id', existing.id);

        if (error) {
          console.error('[RecommendationHistoryRepository] Error tracking completed:', error);
          throw error;
        }
      } else {
        // Create new record with completion data
        await this.createHistory({
          user_id: userId,
          recommendation_id: recommendationId,
          shown_at: now,
          completed_at: outcome.completedSuccessfully ? now : null,
          was_useful: outcome.wasUseful ?? null,
          student_feedback: outcome.feedback || null,
        });
      }
    } catch (error) {
      console.error('[RecommendationHistoryRepository] Error tracking completed:', error);
      throw error;
    }
  }

  /**
   * Get recent recommendations for a user
   */
  async getRecentRecommendations(userId: string, limit: number = 50): Promise<RecommendationHistory[]> {
    try {
      const { data, error } = await supabase
        .from('recommendation_history')
        .select('*')
        .eq('user_id', userId)
        .order('shown_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('[RecommendationHistoryRepository] Error retrieving recent recommendations:', error);
        return [];
      }

      return data as RecommendationHistory[];
    } catch (error) {
      console.error('[RecommendationHistoryRepository] Error retrieving recent recommendations:', error);
      return [];
    }
  }

  /**
   * Get recommendation history by user ID and recommendation ID
   */
  async getRecommendationHistory(userId: string, recommendationId: string): Promise<RecommendationHistory | null> {
    try {
      const { data, error } = await supabase
        .from('recommendation_history')
        .select('*')
        .eq('user_id', userId)
        .eq('recommendation_id', recommendationId)
        .order('shown_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows returned
          return null;
        }
        console.error('[RecommendationHistoryRepository] Error retrieving recommendation history:', error);
        return null;
      }

      return data as RecommendationHistory | null;
    } catch (error) {
      console.error('[RecommendationHistoryRepository] Error retrieving recommendation history:', error);
      return null;
    }
  }

  /**
   * Get all recommendation history for a user
   */
  async getHistoryByUserId(userId: string): Promise<RecommendationHistory[]> {
    try {
      const { data, error } = await supabase
        .from('recommendation_history')
        .select('*')
        .eq('user_id', userId)
        .order('shown_at', { ascending: false });

      if (error) {
        console.error('[RecommendationHistoryRepository] Error retrieving history by user ID:', error);
        return [];
      }

      return data as RecommendationHistory[];
    } catch (error) {
      console.error('[RecommendationHistoryRepository] Error retrieving history by user ID:', error);
      return [];
    }
  }
}

// Create a singleton instance for the application
export const recommendationHistoryRepository = new RecommendationHistoryRepositoryImpl();
