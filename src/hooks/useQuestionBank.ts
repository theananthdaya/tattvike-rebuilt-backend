import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getQuestionBankOverview,
  getQuestionsBySubjectId,
  getQuestionsByTopicId,
  getQuestionById,
  addQuestion,
  updateQuestion,
  deleteQuestion
} from '@/services/questionBankService';
import { UIQuestionBankOverview, UIQuestion, UIQuestionCreateRequest, UIQuestionUpdateRequest } from '@/lib/types/uiModels';

/**
 * Custom hook for Question Bank management
 * Handles question CRUD operations and statistics
 * Uses React Query for data fetching and caching
 */
export function useQuestionBank(platformTeacherId: string, subjectId?: string) {
  const queryClient = useQueryClient();

  /**
   * Get question bank overview (React Query)
   */
  const {
    data: questionOverview,
    isLoading: isLoadingOverview,
    error: overviewError,
    refetch: refetchOverview
  } = useQuery<UIQuestionBankOverview>({
    queryKey: ['question-bank-overview', platformTeacherId, subjectId],
    queryFn: () => getQuestionBankOverview(platformTeacherId, subjectId!),
    enabled: !!platformTeacherId && !!subjectId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  /**
   * Get questions by subject ID
   */
  const {
    data: questionsBySubject,
    isLoading: isLoadingQuestionsBySubject,
    error: questionsBySubjectError,
    refetch: refetchQuestionsBySubject
  } = useQuery<UIQuestion[]>({
    queryKey: ['questions-by-subject', platformTeacherId, subjectId],
    queryFn: () => getQuestionsBySubjectId(platformTeacherId, subjectId!),
    enabled: !!platformTeacherId && !!subjectId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  /**
   * Get questions by topic ID
   */
  const useQuestionsByTopic = (topicId?: string) => {
    return useQuery<UIQuestion[]>({
      queryKey: ['questions-by-topic', platformTeacherId, topicId],
      queryFn: () => getQuestionsByTopicId(platformTeacherId, topicId!),
      enabled: !!platformTeacherId && !!topicId,
      staleTime: 2 * 60 * 1000, // 2 minutes
    });
  };

  /**
   * Get question by ID
   */
  const useQuestion = (questionId?: string) => {
    return useQuery<UIQuestion | null>({
      queryKey: ['question', platformTeacherId, questionId],
      queryFn: () => getQuestionById(platformTeacherId, questionId!),
      enabled: !!platformTeacherId && !!questionId,
      staleTime: 2 * 60 * 1000, // 2 minutes
    });
  };

  /**
   * Add question mutation
   */
  const createQuestionMutation = useMutation({
    mutationFn: ({ subjectId, request }: { subjectId: string; request: UIQuestionCreateRequest }) =>
      addQuestion(platformTeacherId, subjectId, request),
    onSuccess: (_, variables) => {
      toast.success('Question added successfully');
      queryClient.invalidateQueries({ queryKey: ['question-bank-overview', platformTeacherId, variables.subjectId] });
      queryClient.invalidateQueries({ queryKey: ['questions-by-subject', platformTeacherId, variables.subjectId] });
      queryClient.invalidateQueries({ queryKey: ['questions-by-topic', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to add question: ${error.message}`);
    }
  });

  /**
   * Update question mutation
   */
  const updateQuestionMutation = useMutation({
    mutationFn: ({ questionId, request }: { questionId: string; request: UIQuestionUpdateRequest }) =>
      updateQuestion(platformTeacherId, questionId, request),
    onSuccess: () => {
      toast.success('Question updated successfully');
      queryClient.invalidateQueries({ queryKey: ['question-bank-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['questions-by-subject', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['questions-by-topic', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['question', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update question: ${error.message}`);
    }
  });

  /**
   * Delete question mutation
   */
  const deleteQuestionMutation = useMutation({
    mutationFn: (questionId: string) => deleteQuestion(platformTeacherId, questionId),
    onSuccess: () => {
      toast.success('Question deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['question-bank-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['questions-by-subject', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['questions-by-topic', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['question', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete question: ${error.message}`);
    }
  });

  return {
    // Data
    questionOverview,
    questionsBySubject,
    
    // Loading states
    isLoadingOverview,
    isLoadingQuestionsBySubject,
    isCreatingQuestion: createQuestionMutation.isPending,
    isUpdatingQuestion: updateQuestionMutation.isPending,
    isDeletingQuestion: deleteQuestionMutation.isPending,
    
    // Error states
    overviewError,
    questionsBySubjectError,
    createQuestionError: createQuestionMutation.error,
    updateQuestionError: updateQuestionMutation.error,
    deleteQuestionError: deleteQuestionMutation.error,
    
    // Actions
    createQuestion: createQuestionMutation.mutate,
    updateQuestionData: updateQuestionMutation.mutate,
    removeQuestion: deleteQuestionMutation.mutate,
    
    // Mutations (for access to full mutation object if needed)
    createQuestionMutation,
    updateQuestionMutation,
    deleteQuestionMutation,
    
    // Utility
    refetchOverview,
    refetchQuestionsBySubject,
    
    // Hooks for topic-specific and single question queries
    useQuestionsByTopic,
    useQuestion
  };
}
