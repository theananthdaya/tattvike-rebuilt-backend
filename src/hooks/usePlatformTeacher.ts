import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  getDashboardSummary,
  getAssignedBoardSubjects,
  getBoardSubjectOverview,
  markSubjectComplete as markSubjectCompleteService,
  markSubjectPublished as markSubjectPublishedService,
  unpublishSubject as unpublishSubjectService,
  checkSubjectUsage as checkSubjectUsageService,
  updateBoardSubject as updateBoardSubjectService
} from '@/services/platformTeacherService';
import {
  updateLessonContent,
  updateTopicContent,
  updateConceptContent
} from '@/services/subjectContentManagementService';
import { 
  UIPlatformTeacherDashboard, 
  UIBoardSubjectSummary, 
  UIBoardSubjectOverview, 
  UIBoardSubjectCreateRequest, 
  UIBoardSubjectUpdateRequest,
  UILessonUpdateRequest,
  UITopicUpdateRequest,
  UIConceptUpdateRequest
} from '@/lib/types/uiModels';

/**
 * Custom hook for Platform Teacher functionality
 * Uses React Query for data fetching and caching
 */
export function usePlatformTeacher(platformTeacherId: string) {
  const queryClient = useQueryClient();

  /**
   * Get dashboard summary (React Query)
   */
  const {
    data: dashboardData,
    isLoading: isLoadingDashboard,
    error: dashboardError,
    refetch: refetchDashboard
  } = useQuery<UIPlatformTeacherDashboard>({
    queryKey: ['platform-teacher-dashboard', platformTeacherId],
    queryFn: () => getDashboardSummary(platformTeacherId),
    enabled: !!platformTeacherId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  /**
   * Get assigned board subjects (React Query)
   */
  const {
    data: assignedSubjects = [],
    isLoading: isLoadingSubjects,
    error: subjectsError,
    refetch: refetchSubjects
  } = useQuery<UIBoardSubjectSummary[]>({
    queryKey: ['assigned-board-subjects', platformTeacherId],
    queryFn: () => getAssignedBoardSubjects(platformTeacherId),
    enabled: !!platformTeacherId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  /**
   * Get subject overview function
   * Note: For subject-specific overview, use a separate hook or call the service directly
   * This is kept as a simple async function for backward compatibility
   */
  const getSubjectOverview = async (subjectId: string): Promise<UIBoardSubjectOverview | null> => {
    try {
      return await getBoardSubjectOverview(platformTeacherId, subjectId);
    } catch (error) {
      console.error('Failed to get subject overview:', error);
      return null;
    }
  };

  /**
   * Mark subject as complete mutation
   */
  const markSubjectCompleteMutation = useMutation({
    mutationFn: (subjectId: string) => markSubjectCompleteService(platformTeacherId, subjectId),
    onSuccess: () => {
      toast.success('Subject marked as complete');
      queryClient.invalidateQueries({ queryKey: ['assigned-board-subjects', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['platform-teacher-dashboard', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to mark subject as complete: ${error.message}`);
    }
  });

  /**
   * Mark subject as published mutation
   */
  const markSubjectPublishedMutation = useMutation({
    mutationFn: (subjectId: string) => markSubjectPublishedService(platformTeacherId, subjectId),
    onSuccess: (_, subjectId) => {
      toast.success('Subject published successfully');
      queryClient.invalidateQueries({ queryKey: ['assigned-board-subjects', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['platform-teacher-dashboard', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId, subjectId] });
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to publish subject: ${error.message}`);
    }
  });

  /**
   * Unpublish subject mutation
   */
  const unpublishSubjectMutation = useMutation({
    mutationFn: (subjectId: string) => unpublishSubjectService(platformTeacherId, subjectId),
    onSuccess: (_, subjectId) => {
      toast.success('Subject unpublished successfully. You can now edit the content.');
      queryClient.invalidateQueries({ queryKey: ['assigned-board-subjects', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['platform-teacher-dashboard', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId, subjectId] });
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to unpublish subject: ${error.message}`);
    }
  });


  /**
   * Update board subject mutation
   */
  const updateBoardSubjectMutation = useMutation({
    mutationFn: (request: UIBoardSubjectUpdateRequest) => updateBoardSubjectService(platformTeacherId, request),
    onSuccess: () => {
      toast.success('Board subject updated successfully');
      queryClient.invalidateQueries({ queryKey: ['assigned-board-subjects', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update board subject: ${error.message}`);
    }
  });

  /**
   * Update lesson content mutation
   */
  const updateLessonContentMutation = useMutation({
    mutationFn: ({ lessonId, request }: { lessonId: string; request: UILessonUpdateRequest }) =>
      updateLessonContent(platformTeacherId, lessonId, request),
    onSuccess: () => {
      toast.success('Lesson updated successfully');
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update lesson: ${error.message}`);
    }
  });

  /**
   * Update topic content mutation
   */
  const updateTopicContentMutation = useMutation({
    mutationFn: ({ topicId, request }: { topicId: string; request: UITopicUpdateRequest }) =>
      updateTopicContent(platformTeacherId, topicId, request),
    onSuccess: () => {
      toast.success('Topic updated successfully');
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update topic: ${error.message}`);
    }
  });

  /**
   * Update concept content mutation
   */
  const updateConceptContentMutation = useMutation({
    mutationFn: ({ conceptId, request }: { conceptId: string; request: UIConceptUpdateRequest }) =>
      updateConceptContent(platformTeacherId, conceptId, request),
    onSuccess: () => {
      toast.success('Concept updated successfully');
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update concept: ${error.message}`);
    }
  });

  return {
    // Data
    dashboardData,
    assignedSubjects,
    
    // Loading states
    isLoadingDashboard,
    isLoadingSubjects,
    isLoading: isLoadingDashboard || isLoadingSubjects,
    isMarkingComplete: markSubjectCompleteMutation.isPending,
    isMarkingPublished: markSubjectPublishedMutation.isPending,
    isUnpublishing: unpublishSubjectMutation.isPending,
    isUpdatingSubject: updateBoardSubjectMutation.isPending,
    isUpdatingLesson: updateLessonContentMutation.isPending,
    isUpdatingTopic: updateTopicContentMutation.isPending,
    isUpdatingConcept: updateConceptContentMutation.isPending,
    
    // Error states
    dashboardError,
    subjectsError,
    
    // Actions
    markSubjectComplete: markSubjectCompleteMutation.mutate,
    markSubjectPublished: markSubjectPublishedMutation.mutate,
    unpublishSubject: unpublishSubjectMutation.mutate,
    checkSubjectUsage: checkSubjectUsageService,
    updateBoardSubject: updateBoardSubjectMutation.mutate,
    updateLessonContent: updateLessonContentMutation.mutate,
    updateTopicContent: updateTopicContentMutation.mutate,
    updateConceptContent: updateConceptContentMutation.mutate,
    getSubjectOverview,
    
    // Mutations (for access to full mutation object if needed)
    markSubjectCompleteMutation,
    markSubjectPublishedMutation,
    unpublishSubjectMutation,
    updateBoardSubjectMutation,
    updateLessonContentMutation,
    updateTopicContentMutation,
    updateConceptContentMutation,
    
    // Utility
    refetchDashboard,
    refetchSubjects,
    refreshData: () => {
      refetchDashboard();
      refetchSubjects();
    }
  };
}
