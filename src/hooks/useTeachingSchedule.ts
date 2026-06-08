import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  generateTeachingSchedule,
  saveTeachingSchedule,
  getTeachingSchedule,
  updateTeachingSchedule,
  deleteTeachingSchedule,
  deleteTeachingScheduleForSubject,
  overrideTeachingScheduleForSchool,
  getTeachingScheduleForSchoolSubject,
  getPastPlannedTopicsForSchoolTeacher,
  saveSchoolTeachingSchedule,
  updateSchoolTeachingSchedule,
  deleteSchoolTeachingSchedule,
  revertToBoardTeachingSchedule,
} from '@/services/teachingScheduleService';
import {
  UITeachingSchedule,
  UITeachingScheduleGenerateRequest,
  UITeachingScheduleSaveRequest,
  UITeachingScheduleUpdateRequest,
  UISchoolTeachingScheduleSaveRequest,
  UISchoolTeachingScheduleUpdateRequest,
  UIPastPlannedTopicGroup,
} from '@/lib/types/uiModels';

/**
 * Hook for generating teaching schedule
 */
export function useGenerateTeachingSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: generateTeachingSchedule,
    onSuccess: (data, variables) => {
      // Invalidate queries to refresh schedule view after generation
      queryClient.invalidateQueries({ 
        queryKey: ['teaching-schedule', variables.boardGradeSubjectId, variables.academicYearId] 
      });
      toast.success('Teaching schedule generated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to generate teaching schedule:', error);
      toast.error(`Failed to generate teaching schedule: ${error.message}`);
    }
  });
}

/**
 * Hook for getting teaching schedule
 */
export function useTeachingSchedule(subjectId?: string, academicYearId?: string) {
  const { 
    data: schedule, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['teaching-schedule', subjectId, academicYearId],
    queryFn: () => getTeachingSchedule(subjectId!, academicYearId!),
    enabled: !!subjectId && !!academicYearId,
  });

  return {
    schedule,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook for saving teaching schedule
 */
export function useSaveTeachingSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveTeachingSchedule,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['teaching-schedule', variables.boardGradeSubjectId, variables.academicYearId] 
      });
      toast.success('Teaching schedule saved successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to save teaching schedule:', error);
      toast.error(`Failed to save teaching schedule: ${error.message}`);
    }
  });
}

/**
 * Hook for updating teaching schedule
 */
export function useUpdateTeachingSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTeachingSchedule,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['teaching-schedule', variables.subjectId, variables.academicYearId] 
      });
      toast.success('Teaching schedule updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update teaching schedule:', error);
      toast.error(`Failed to update teaching schedule: ${error.message}`);
    }
  });
}

/**
 * Hook for deleting teaching schedule
 */
export function useDeleteTeachingSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ topicId, subjectId, academicYearId }: { topicId: string; subjectId: string; academicYearId: string }) =>
      deleteTeachingSchedule(topicId, subjectId, academicYearId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['teaching-schedule', variables.subjectId, variables.academicYearId] 
      });
      toast.success('Topic removed from schedule');
    },
    onError: (error: Error) => {
      console.error('Failed to delete teaching schedule:', error);
      toast.error(`Failed to delete teaching schedule: ${error.message}`);
    }
  });
}

/**
 * Hook for deleting all teaching schedules for a subject
 */
export function useDeleteTeachingScheduleForSubject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ subjectId, academicYearId }: { subjectId: string; academicYearId: string }) =>
      deleteTeachingScheduleForSubject(subjectId, academicYearId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['teaching-schedule', variables.subjectId, variables.academicYearId] 
      });
      toast.success('Teaching schedule deleted successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to delete teaching schedule:', error);
      toast.error(`Failed to delete teaching schedule: ${error.message}`);
    }
  });
}

// School-level hooks (School Teacher)

/**
 * Hook for getting teaching schedule for school subject (with fallback)
 */
export function useTeachingScheduleForSchoolSubject(
  schoolSubjectId?: string,
  academicYearId?: string
) {
  const { 
    data: schedule, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['school-teaching-schedule', schoolSubjectId, academicYearId],
    queryFn: () => getTeachingScheduleForSchoolSubject(schoolSubjectId!, academicYearId!),
    enabled: !!schoolSubjectId && !!academicYearId,
  });

  return {
    schedule,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook for overriding board teaching schedule for school
 */
export function useOverrideTeachingScheduleForSchool() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ 
      boardSubjectId, 
      schoolSubjectId, 
      academicYearId, 
      userId 
    }: { 
      boardSubjectId: string; 
      schoolSubjectId: string; 
      academicYearId: string; 
      userId: string;
    }) =>
      overrideTeachingScheduleForSchool(boardSubjectId, schoolSubjectId, academicYearId, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-teaching-schedule', variables.schoolSubjectId, variables.academicYearId] 
      });
      toast.success('Teaching schedule overridden successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to override teaching schedule:', error);
      toast.error(`Failed to override teaching schedule: ${error.message}`);
    }
  });
}

/**
 * Hook for saving school teaching schedule
 */
export function useSaveSchoolTeachingSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveSchoolTeachingSchedule,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-teaching-schedule', variables.schoolGradeSubjectId, variables.academicYearId] 
      });
      toast.success('Teaching schedule saved successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to save school teaching schedule:', error);
      toast.error(`Failed to save teaching schedule: ${error.message}`);
    }
  });
}

/**
 * Hook for updating school teaching schedule
 */
export function useUpdateSchoolTeachingSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateSchoolTeachingSchedule,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-teaching-schedule', variables.schoolSubjectId, variables.academicYearId] 
      });
      queryClient.invalidateQueries({ queryKey: ['past-planned-topics'] });
      toast.success('Teaching schedule updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update school teaching schedule:', error);
      toast.error(`Failed to update teaching schedule: ${error.message}`);
    }
  });
}

/**
 * Hook for deleting school teaching schedule
 */
export function useDeleteSchoolTeachingSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ topicId, schoolSubjectId, academicYearId }: { topicId: string; schoolSubjectId: string; academicYearId: string }) =>
      deleteSchoolTeachingSchedule(topicId, schoolSubjectId, academicYearId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-teaching-schedule', variables.schoolSubjectId, variables.academicYearId] 
      });
      toast.success('Topic removed from schedule');
    },
    onError: (error: Error) => {
      console.error('Failed to delete school teaching schedule:', error);
      toast.error(`Failed to delete teaching schedule: ${error.message}`);
    }
  });
}

/**
 * Hook for reverting to board teaching schedule
 */
export function useRevertToBoardTeachingSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ schoolSubjectId, academicYearId }: { schoolSubjectId: string; academicYearId: string }) =>
      revertToBoardTeachingSchedule(schoolSubjectId, academicYearId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-teaching-schedule', variables.schoolSubjectId, variables.academicYearId] 
      });
      toast.success('Reverted to board template successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to revert to board teaching schedule:', error);
      toast.error(`Failed to revert: ${error.message}`);
    }
  });
}

/**
 * Hook for past-planned topics (planned from year start through end of current week, not yet marked taught).
 * Used to show "Have you taught these?" modal when a school teacher logs in.
 */
export function usePastPlannedTopicsForSchoolTeacher(teacherId?: string) {
  const queryClient = useQueryClient();
  const { data: groups = [], isLoading, error, refetch } = useQuery<UIPastPlannedTopicGroup[]>({
    queryKey: ['past-planned-topics', teacherId],
    queryFn: () => getPastPlannedTopicsForSchoolTeacher(teacherId!),
    enabled: !!teacherId,
    staleTime: 60 * 1000, // 1 minute
  });

  return {
    groups,
    isLoading,
    error,
    refetch: () => {
      queryClient.invalidateQueries({ queryKey: ['past-planned-topics', teacherId] });
      return refetch();
    },
  };
}
