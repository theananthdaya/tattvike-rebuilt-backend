import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getSubjectExamsForSchedule,
  createSubjectExam,
  updateSubjectExam,
  deleteSubjectExam,
} from '@/services/examService';
import { 
  UISubjectExam,
  UISubjectExamCreateRequest,
  UISubjectExamUpdateRequest,
} from '@/lib/types/uiModels';

/**
 * Hook for getting subject exams for an exam schedule
 */
export function useSubjectExamsForSchedule(examScheduleId?: string) {
  const { 
    data: subjectExams = [], 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['subject-exams', examScheduleId],
    queryFn: () => getSubjectExamsForSchedule(examScheduleId!),
    enabled: !!examScheduleId,
  });

  return {
    subjectExams,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook for creating a subject exam
 */
export function useCreateSubjectExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UISubjectExamCreateRequest) =>
      createSubjectExam(request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ 
        queryKey: ['subject-exams', data.schoolGradeExamScheduleId] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['subject-exams'] 
      });
      toast.success('Subject exam created successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to create subject exam:', error);
      toast.error(`Failed to create subject exam: ${error.message}`);
    }
  });
}

/**
 * Hook for updating a subject exam
 */
export function useUpdateSubjectExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UISubjectExamUpdateRequest) =>
      updateSubjectExam(request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ 
        queryKey: ['subject-exams', data.schoolGradeExamScheduleId] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['subject-exams'] 
      });
      toast.success('Subject exam updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update subject exam:', error);
      toast.error(`Failed to update subject exam: ${error.message}`);
    }
  });
}

/**
 * Hook for deleting a subject exam
 */
export function useDeleteSubjectExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (examId: string) =>
      deleteSubjectExam(examId),
    onSuccess: (_, examId) => {
      queryClient.invalidateQueries({ 
        queryKey: ['subject-exams'] 
      });
      toast.success('Subject exam deleted successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to delete subject exam:', error);
      toast.error(`Failed to delete subject exam: ${error.message}`);
    }
  });
}
