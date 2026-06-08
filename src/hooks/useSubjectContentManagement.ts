import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getSubjectManagementOverview,
  createLessonContent,
  updateLessonContent,
  createTopicContent,
  updateTopicContent,
  createConceptContent,
  updateConceptContent,
  uploadTextbook,
  processTextbookExtraction,
  validateExtractedContent,
  validateSubjectContent,
  approveExtractedContent,
  regenerateConceptExplanation,
  regenerateConceptAssessment
} from '@/services/subjectContentManagementService';
import {
  UISubjectManagementOverview,
  UITextbookUpload,
  UIExtractedContent,
  UIContentValidation,
  UILessonCreateRequest,
  UILessonUpdateRequest,
  UITopicCreateRequest,
  UITopicUpdateRequest,
  UIConceptCreateRequest,
  UIConceptUpdateRequest
} from '@/lib/types/uiModels';

/**
 * Custom hook for Subject Content Management
 * Handles textbook uploads, content editing, and validation
 * Uses React Query for data fetching and caching
 */
export function useSubjectContentManagement(platformTeacherId: string, subjectId?: string) {
  const queryClient = useQueryClient();

  /**
   * Get subject management overview (React Query)
   */
  const {
    data: subjectOverview,
    isLoading: isLoadingOverview,
    error: overviewError,
    refetch: refetchOverview
  } = useQuery<UISubjectManagementOverview>({
    queryKey: ['subject-management-overview', platformTeacherId, subjectId],
    queryFn: () => getSubjectManagementOverview(platformTeacherId, subjectId!),
    enabled: !!platformTeacherId && !!subjectId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  /**
   * Create lesson content mutation
   */
  const createLessonMutation = useMutation({
    mutationFn: (request: UILessonCreateRequest) =>
      createLessonContent(platformTeacherId, request),
    onSuccess: () => {
      toast.success('Lesson created successfully');
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to create lesson: ${error.message}`);
    }
  });

  /**
   * Update lesson content mutation
   */
  const updateLessonMutation = useMutation({
    mutationFn: ({ lessonId, request }: { lessonId: string; request: UILessonUpdateRequest }) =>
      updateLessonContent(platformTeacherId, lessonId, request),
    onSuccess: () => {
      toast.success('Lesson updated successfully');
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update lesson: ${error.message}`);
    }
  });

  /**
   * Create topic content mutation
   */
  const createTopicMutation = useMutation({
    mutationFn: (request: UITopicCreateRequest) =>
      createTopicContent(platformTeacherId, request),
    onSuccess: () => {
      toast.success('Topic created successfully');
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to create topic: ${error.message}`);
    }
  });

  /**
   * Update topic content mutation
   */
  const updateTopicMutation = useMutation({
    mutationFn: ({ topicId, request }: { topicId: string; request: UITopicUpdateRequest }) =>
      updateTopicContent(platformTeacherId, topicId, request),
    onSuccess: () => {
      toast.success('Topic updated successfully');
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update topic: ${error.message}`);
    }
  });

  /**
   * Create concept content mutation
   */
  const createConceptMutation = useMutation({
    mutationFn: (request: UIConceptCreateRequest) =>
      createConceptContent(platformTeacherId, request),
    onSuccess: () => {
      toast.success('Concept created successfully');
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to create concept: ${error.message}`);
    }
  });

  /**
   * Update concept content mutation
   */
  const updateConceptMutation = useMutation({
    mutationFn: ({ conceptId, request }: { conceptId: string; request: UIConceptUpdateRequest }) =>
      updateConceptContent(platformTeacherId, conceptId, request),
    onSuccess: () => {
      toast.success('Concept updated successfully');
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update concept: ${error.message}`);
    }
  });

  /**
   * Upload textbook file mutation
   * Note: File is NOT stored in Supabase Storage - it will be passed to AI service
   * Only file metadata is saved to the database
   */
  const uploadTextbookMutation = useMutation({
    mutationFn: ({ subjectId, fileName, fileSize, fileType }: { subjectId: string; fileName: string; fileSize: number; fileType: string }) =>
      uploadTextbook(platformTeacherId, subjectId, fileName, fileSize, fileType),
    onSuccess: () => {
      toast.success('Textbook file metadata saved. File will be processed by AI service.');
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to save textbook metadata: ${error.message}`);
    }
  });

  /**
   * Process textbook extraction mutation (calls AI service)
   * PLACEHOLDER: Returns mock data. AI service integration to be done later
   */
  const processExtractionMutation = useMutation({
    mutationFn: ({ subjectId, file }: { subjectId: string; file: File }) => processTextbookExtraction(subjectId, file),
    onSuccess: () => {
      toast.success('Textbook extraction completed');
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to process textbook extraction: ${error.message}`);
    }
  });

  /**
   * Validate extracted content mutation
   */
  const validateExtractedMutation = useMutation({
    mutationFn: ({ subjectId, extractedData }: { subjectId: string; extractedData: UIExtractedContent }) =>
      validateExtractedContent(subjectId, extractedData),
    onError: (error: Error) => {
      toast.error(`Failed to validate extracted content: ${error.message}`);
    }
  });

  /**
   * Approve extracted content mutation
   */
  const approveExtractedMutation = useMutation({
    mutationFn: ({ subjectId, extractedContent, pdfFile }: { 
      subjectId: string; 
      extractedContent: UIExtractedContent;
      pdfFile?: File | Blob;
    }) =>
      approveExtractedContent(platformTeacherId, subjectId, extractedContent, pdfFile),
    onSuccess: () => {
      toast.success('Extracted content approved and imported successfully');
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId, subjectId] });
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId, subjectId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to approve extracted content: ${error.message}`);
    }
  });

  /**
   * Validate subject content mutation
   */
  const validateContentMutation = useMutation({
    mutationFn: (subjectId: string) => validateSubjectContent(platformTeacherId, subjectId),
    onSuccess: () => {
      toast.success('Content validation completed');
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to validate content: ${error.message}`);
    }
  });

  /**
   * Regenerate concept explanation mutation
   */
  const regenerateExplanationMutation = useMutation({
    mutationFn: ({ conceptId, options }: { conceptId: string; options: { predefinedPrompt?: string; customPrompt?: string; relatedContentLinks?: string } }) =>
      regenerateConceptExplanation(conceptId, options),
    onSuccess: () => {
      toast.success('Explanation regenerated successfully');
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to regenerate explanation: ${error.message}`);
    }
  });

  /**
   * Regenerate concept assessment mutation
   */
  const regenerateAssessmentMutation = useMutation({
    mutationFn: ({ conceptId, options }: { conceptId: string; options: { predefinedPrompt?: string; customPrompt?: string; relatedContentLinks?: string } }) =>
      regenerateConceptAssessment(conceptId, options),
    onSuccess: () => {
      toast.success('Assessment questions regenerated successfully');
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to regenerate assessment: ${error.message}`);
    }
  });


  return {
    // Data
    subjectOverview,
    
    // Loading states
    isLoadingOverview,
    isCreatingLesson: createLessonMutation.isPending,
    isUpdatingLesson: updateLessonMutation.isPending,
    isCreatingTopic: createTopicMutation.isPending,
    isUpdatingTopic: updateTopicMutation.isPending,
    isCreatingConcept: createConceptMutation.isPending,
    isUpdatingConcept: updateConceptMutation.isPending,
    isUploadingTextbook: uploadTextbookMutation.isPending,
    isProcessingExtraction: processExtractionMutation.isPending,
    isValidatingExtracted: validateExtractedMutation.isPending,
    isValidatingContent: validateContentMutation.isPending,
    isApprovingExtracted: approveExtractedMutation.isPending,
    isRegeneratingExplanation: regenerateExplanationMutation.isPending,
    isRegeneratingAssessment: regenerateAssessmentMutation.isPending,
    
    // Error states
    overviewError,
    updateLessonError: updateLessonMutation.error,
    updateTopicError: updateTopicMutation.error,
    updateConceptError: updateConceptMutation.error,
    uploadTextbookError: uploadTextbookMutation.error,
    processExtractionError: processExtractionMutation.error,
    validateExtractedError: validateExtractedMutation.error,
    validateContentError: validateContentMutation.error,
    approveExtractedError: approveExtractedMutation.error,
    regenerateExplanationError: regenerateExplanationMutation.error,
    regenerateAssessmentError: regenerateAssessmentMutation.error,
    
    // Actions
    createLesson: createLessonMutation.mutate,
    updateLesson: updateLessonMutation.mutate,
    createTopic: createTopicMutation.mutate,
    updateTopic: updateTopicMutation.mutate,
    createConcept: createConceptMutation.mutate,
    updateConcept: updateConceptMutation.mutate,
    uploadTextbookFile: uploadTextbookMutation.mutate,
    processExtraction: processExtractionMutation.mutate,
    validateExtracted: validateExtractedMutation.mutate,
    validateContent: validateContentMutation.mutate,
    approveExtractedContent: approveExtractedMutation.mutate,
    regenerateExplanation: regenerateExplanationMutation.mutate,
    regenerateAssessment: regenerateAssessmentMutation.mutate,
    
    // Mutations (for access to full mutation object if needed)
    createLessonMutation,
    updateLessonMutation,
    createTopicMutation,
    updateTopicMutation,
    createConceptMutation,
    updateConceptMutation,
    uploadTextbookMutation,
    processExtractionMutation,
    validateExtractedMutation,
    validateContentMutation,
    approveExtractedMutation,
    regenerateExplanationMutation,
    regenerateAssessmentMutation,
    
    // Utility
    refetchOverview,
  };
}

