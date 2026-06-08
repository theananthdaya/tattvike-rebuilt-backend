import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { generateLearningRecommendations, LearningRecommendation, RecommendationResult } from '@/services/recommendationService';
import { invalidateDailyCache } from '@/services/recommendationCacheService';
import { trackRecommendationShown } from '@/services/recommendationHistoryService';

export function useLearningRecommendations() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch recommendations using React Query
  // gatherStudentData now fetches all data including upcoming exams internally
  // No need to wait for exam data separately - it's all handled in gatherStudentData
  const {
    data: recommendationResult,
    isLoading,
    error,
    refetch: refetchRecommendations,
  } = useQuery<RecommendationResult>({
    queryKey: ['learning-recommendations', user?.id],
    queryFn: () => {
      if (!user?.id) {
        throw new Error('User not authenticated');
      }
      return generateLearningRecommendations(user.id);
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
  });

  // Manual regeneration mutation
  const regenerateMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) {
        throw new Error('User not authenticated');
      }
      // Invalidate cache first
      await invalidateDailyCache(user.id);
      // Generate new recommendations with forceRegenerate flag
      // Exam data is now fetched internally in gatherStudentData
      return generateLearningRecommendations(user.id, { 
        forceRegenerate: true 
      });
    },
    onSuccess: (data) => {
      // Update query cache (match the query key)
      queryClient.setQueryData(['learning-recommendations', user?.id], data);
      // Track that recommendations were regenerated
      if (data.recommendations.length > 0) {
        data.recommendations.forEach(rec => {
          trackRecommendationShown(user!.id, rec, {
            source: data.source,
            generatedType: 'manual',
          }).catch(err => console.error('Error tracking recommendation:', err));
        });
      }
    },
  });

  // Track recommendations when they're shown
  const trackRecommendationsShown = useCallback(() => {
    if (recommendationResult?.recommendations && user?.id) {
      recommendationResult.recommendations.forEach(rec => {
        trackRecommendationShown(user.id, rec, {
          source: recommendationResult.source,
          generatedType: recommendationResult.fromCache ? 'auto' : 'manual',
        }).catch(err => console.error('Error tracking recommendation:', err));
      });
    }
  }, [recommendationResult, user?.id]);

  return {
    recommendations: recommendationResult?.recommendations || [],
    source: recommendationResult?.source || 'rule-based',
    fromCache: recommendationResult?.fromCache || false,
    aiConfidence: recommendationResult?.aiConfidence,
    fallbackReason: recommendationResult?.fallbackReason,
    isLoading: isLoading || regenerateMutation.isPending,
    error: error || regenerateMutation.error,
    refetch: refetchRecommendations,
    regenerate: regenerateMutation.mutate,
    isRegenerating: regenerateMutation.isPending,
    trackRecommendationsShown,
  };
} 