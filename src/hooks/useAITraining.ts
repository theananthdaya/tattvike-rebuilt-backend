import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getAIResponsesForReview,
  reviewAIResponse,
  getTrainingDataStatistics
} from '@/services/aiTrainingService';
import { UIAIResponse, UITrainingDataStats } from '@/lib/types/uiModels';

/**
 * Custom hook for AI Training and Review
 * Handles AI response review and training data management
 * Uses React Query for data fetching and caching
 */
export function useAITraining(platformTeacherId: string) {
  const queryClient = useQueryClient();

  /**
   * Get AI responses for review (React Query)
   */
  const {
    data: aiResponses = [],
    isLoading: isLoadingResponses,
    error: responsesError,
    refetch: refetchResponses
  } = useQuery<UIAIResponse[]>({
    queryKey: ['ai-responses-for-review', platformTeacherId],
    queryFn: () => getAIResponsesForReview(platformTeacherId),
    enabled: !!platformTeacherId,
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchInterval: 30 * 1000, // Refetch every 30 seconds for pending reviews
  });

  /**
   * Get training data statistics (React Query)
   */
  const {
    data: trainingStats,
    isLoading: isLoadingStats,
    error: statsError,
    refetch: refetchStats
  } = useQuery<UITrainingDataStats>({
    queryKey: ['training-data-stats', platformTeacherId],
    queryFn: () => getTrainingDataStatistics(platformTeacherId),
    enabled: !!platformTeacherId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  /**
   * Review AI response mutation
   */
  const reviewResponseMutation = useMutation({
    mutationFn: ({ responseId, feedback }: { responseId: string; feedback: { reviewStatus: 'approved' | 'rejected' | 'needs_revision'; comments?: string } }) =>
      reviewAIResponse(platformTeacherId, responseId, feedback),
    onSuccess: (_, variables) => {
      const statusMessage = variables.feedback.reviewStatus === 'approved' 
        ? 'Response approved' 
        : variables.feedback.reviewStatus === 'rejected'
        ? 'Response rejected'
        : 'Response marked for revision';
      toast.success(statusMessage);
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['ai-responses-for-review', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['training-data-stats', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to review AI response: ${error.message}`);
    }
  });

  return {
    // Data
    aiResponses,
    trainingStats,
    
    // Loading states
    isLoadingResponses,
    isLoadingStats,
    isReviewingResponse: reviewResponseMutation.isPending,
    
    // Error states
    responsesError,
    statsError,
    reviewResponseError: reviewResponseMutation.error,
    
    // Actions
    reviewResponse: reviewResponseMutation.mutate,
    
    // Mutations (for access to full mutation object if needed)
    reviewResponseMutation,
    
    // Utility
    refetchResponses,
    refetchStats,
    refreshData: () => {
      refetchResponses();
      refetchStats();
    }
  };
}
