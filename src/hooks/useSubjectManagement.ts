import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  createSubject, 
  updateSubject, 
  deleteSubject, 
  getAllSubjectSummaries,
  getSubjectSummary
} from '@/services/subjectManagementService';
import { UIBoardSubjectCreateRequest, UIBoardSubjectUpdateRequest, UIBoardSubjectSummary } from '@/lib/types/uiModels';

/**
 * Hook for managing subjects in platform admin
 * Provides React Query integration for subject CRUD operations
 */
export function useSubjectManagement() {
  const queryClient = useQueryClient();

  // Get all subject summaries
  const {
    data: subjectSummaries,
    isLoading: isLoadingSubjectSummaries,
    error: subjectSummariesError
  } = useQuery<UIBoardSubjectSummary[]>({
    queryKey: ['subjectSummaries'],
    queryFn: getAllSubjectSummaries
  });

  // Create subject mutation
  const createSubjectMutation = useMutation({
    mutationFn: (request: UIBoardSubjectCreateRequest) => createSubject(request),
    onSuccess: () => {
      toast.success('Subject created successfully');
      queryClient.invalidateQueries({ queryKey: ['subjectSummaries'] });
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      queryClient.invalidateQueries({ queryKey: ['boards-with-grades-and-subjects'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to create subject: ${error.message}`);
    }
  });

  // Update subject mutation
  const updateSubjectMutation = useMutation({
    mutationFn: ({ subjectId, request }: { subjectId: string; request: UIBoardSubjectUpdateRequest }) =>
      updateSubject(subjectId, request),
    onSuccess: () => {
      toast.success('Subject updated successfully');
      queryClient.invalidateQueries({ queryKey: ['subjectSummaries'] });
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      queryClient.invalidateQueries({ queryKey: ['boards-with-grades-and-subjects'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update subject: ${error.message}`);
    }
  });

  // Delete subject mutation
  const deleteSubjectMutation = useMutation({
    mutationFn: deleteSubject,
    onSuccess: () => {
      toast.success('Subject deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['subjectSummaries'] });
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      queryClient.invalidateQueries({ queryKey: ['boards-with-grades-and-subjects'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete subject: ${error.message}`);
    }
  });

  // Get single subject summary
  const getSubjectSummaryData = async (subjectId: string) => {
    try {
      return await getSubjectSummary(subjectId);
    } catch (error) {
      console.error('Failed to get subject summary:', error);
      return null;
    }
  };

  return {
    // Data
    subjectSummaries,
    
    // Loading states
    isLoadingSubjectSummaries,
    
    // Error states
    subjectSummariesError,
    
    // Mutations
    createSubjectMutation,
    updateSubjectMutation,
    deleteSubjectMutation,
    
    // Actions
    createSubject: createSubjectMutation.mutate,
    updateSubject: updateSubjectMutation.mutate,
    deleteSubject: deleteSubjectMutation.mutate,
    getSubjectSummary: getSubjectSummaryData,
    
    // Computed values
    isCreatingSubject: createSubjectMutation.isPending,
    isUpdatingSubject: updateSubjectMutation.isPending,
    isDeletingSubject: deleteSubjectMutation.isPending
  };
}
