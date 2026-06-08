import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { updateExamTopicProgress } from '@/services/ExamTopicService';
import { useAuth } from './useAuth';
import { ExamTopicWithProgress } from '@/lib/types/uiModels';
import { toast } from 'sonner';

/**
 * Hook for managing exam topic progress
 * Handles the binary status system: "Not Revised" → "Revised"
 */
export function useExamTopicWithProgress(
  examTopicId: string | undefined, 
  refetch?: () => void
) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const updateStatusMutation = useMutation({
    mutationFn: ({ status }: { status: 'Revised' | 'Not Revised' }) => {
      if (!user?.id || !examTopicId) throw new Error("User ID and Exam Topic ID are required");
      return updateExamTopicProgress(user.id, examTopicId, status);
    },
    onSuccess: () => {
      // Invalidate all exam-related queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['exam-topics'] });
      queryClient.invalidateQueries({ queryKey: ['exam-assessments'] });
      queryClient.invalidateQueries({ queryKey: ['exam-topics-progress'] });
      
      // Also call the refetch function if provided
      if (refetch) {
        refetch();
      }
      
      toast.success("Topic status updated successfully");
    },
    onError: (error) => {
      console.error('Failed to update exam topic status:', error);
      toast.error("Failed to update topic status", {
        description: "Please try again later."
      });
    }
  });

  return {
    updateExamTopicStatus: (status: 'Revised' | 'Not Revised') => updateStatusMutation.mutate({ status }),
    isUpdating: updateStatusMutation.isPending
  };
} 