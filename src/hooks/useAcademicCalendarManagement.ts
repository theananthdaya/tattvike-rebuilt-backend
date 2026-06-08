import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  getExamSchedulesByBoardGrade,
  getExamSchedulesByAcademicYear,
  getExamScheduleById,
  createExamSchedule,
  updateExamSchedule,
  deleteExamSchedule,
  getAcademicYearsByBoardGrade,
  getAcademicYearById,
  createAcademicYear,
  updateAcademicYear,
  deleteAcademicYear,
  copyAcademicYear,
  getHolidaysByAcademicYear,
  createHoliday,
  updateHoliday,
  deleteHoliday,
} from '@/services/academicCalendarService';
import { 
  UIAcademicCalendarSchedule, 
  UIAcademicCalendarCreateRequest, 
  UIAcademicCalendarUpdateRequest,
  UIAcademicYear,
  UIAcademicYearCreateRequest,
  UIAcademicYearUpdateRequest,
  UIHoliday,
  UIHolidayCreateRequest,
  UIHolidayUpdateRequest,
} from '@/lib/types/uiModels';

/**
 * Hook for managing academic calendar templates
 * Provides React Query integration for exam schedule CRUD operations
 */
export function useAcademicCalendarManagement(boardGradeId?: string) {
  const queryClient = useQueryClient();

  // Get exam schedules for a board grade
  const { 
    data: schedules = [], 
    isLoading: isLoadingSchedules, 
    error: schedulesError,
    refetch: refetchSchedules
  } = useQuery({
    queryKey: ['academic-calendar-schedules', boardGradeId],
    queryFn: () => getExamSchedulesByBoardGrade(boardGradeId!),
    enabled: !!boardGradeId,
  });

  // Create exam schedule mutation
  const createScheduleMutation = useMutation({
    mutationFn: createExamSchedule,
    onSuccess: (data, variables) => {
      // Invalidate both query keys to ensure UI updates
      if (variables.academicYearId) {
        queryClient.invalidateQueries({ queryKey: ['exam-schedules-by-academic-year', variables.academicYearId] });
      }
      if (variables.boardGradeId) {
        queryClient.invalidateQueries({ queryKey: ['academic-calendar-schedules', variables.boardGradeId] });
      }
      toast.success('Exam schedule created successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to create exam schedule:', error);
      toast.error(`Failed to create exam schedule: ${error.message}`);
    }
  });

  // Update exam schedule mutation
  const updateScheduleMutation = useMutation({
    mutationFn: ({ id, request }: { id: string; request: UIAcademicCalendarUpdateRequest }) =>
      updateExamSchedule(id, request),
    onSuccess: (data) => {
      // Invalidate both query keys to ensure UI updates
      if (data.academicYearId) {
        queryClient.invalidateQueries({ queryKey: ['exam-schedules-by-academic-year', data.academicYearId] });
      }
      if (data.boardGradeId) {
        queryClient.invalidateQueries({ queryKey: ['academic-calendar-schedules', data.boardGradeId] });
      }
      toast.success('Exam schedule updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update exam schedule:', error);
      toast.error(`Failed to update exam schedule: ${error.message}`);
    }
  });

  // Delete exam schedule mutation
  const deleteScheduleMutation = useMutation({
    mutationFn: deleteExamSchedule,
    onSuccess: () => {
      // Invalidate all exam schedule queries since we don't have academicYearId in delete
      queryClient.invalidateQueries({ queryKey: ['exam-schedules-by-academic-year'] });
      queryClient.invalidateQueries({ queryKey: ['academic-calendar-schedules'] });
      toast.success('Exam schedule deleted successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to delete exam schedule:', error);
      toast.error(`Failed to delete exam schedule: ${error.message}`);
    }
  });

  return {
    // Data
    schedules,
    
    // Loading states
    isLoadingSchedules,
    
    // Error states
    schedulesError,
    
    // Mutations
    createScheduleMutation,
    updateScheduleMutation,
    deleteScheduleMutation,
    
    // Actions
    refetchSchedules,
    
    // Computed values
    isCreatingSchedule: createScheduleMutation.isPending,
    isUpdatingSchedule: updateScheduleMutation.isPending,
    isDeletingSchedule: deleteScheduleMutation.isPending
  };
}

/**
 * Hook for managing a single exam schedule
 */
export function useExamSchedule(scheduleId: string) {
  const queryClient = useQueryClient();

  // Get exam schedule by ID
  const { 
    data: schedule, 
    isLoading, 
    error,
    refetch: refetchSchedule
  } = useQuery({
    queryKey: ['academic-calendar-schedule', scheduleId],
    queryFn: () => getExamScheduleById(scheduleId),
    enabled: !!scheduleId,
  });

  return {
    // Data
    schedule,
    
    // Loading states
    isLoading,
    
    // Error states
    error,
    
    // Utilities
    refetchSchedule
  };
}

/**
 * Hook for managing academic years
 */
export function useAcademicYearsByBoardGrade(boardGradeId?: string) {
  const { 
    data: academicYears = [], 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['academic-years', boardGradeId],
    queryFn: () => getAcademicYearsByBoardGrade(boardGradeId!),
    enabled: !!boardGradeId,
  });

  return {
    academicYears,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook for managing a single academic year
 */
export function useAcademicYear(academicYearId?: string) {
  const { 
    data: academicYear, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['academic-year', academicYearId],
    queryFn: () => getAcademicYearById(academicYearId!),
    enabled: !!academicYearId,
  });

  return {
    academicYear,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook for copying academic year
 */
export function useCopyAcademicYear() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sourceId, targetBoardGradeId, newName }: { sourceId: string; targetBoardGradeId: string; newName: string }) =>
      copyAcademicYear(sourceId, targetBoardGradeId, newName),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['academic-years', data.boardGradeId] });
      toast.success('Academic year copied successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to copy academic year:', error);
      toast.error(`Failed to copy academic year: ${error.message}`);
    }
  });
}

/**
 * Hook for managing academic year CRUD
 */
export function useAcademicYearManagement() {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: createAcademicYear,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['academic-years', data.boardGradeId] });
      toast.success('Academic year created successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to create academic year:', error);
      toast.error(`Failed to create academic year: ${error.message}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, request }: { id: string; request: UIAcademicYearUpdateRequest }) =>
      updateAcademicYear(id, request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['academic-year', data.id] });
      queryClient.invalidateQueries({ queryKey: ['academic-years', data.boardGradeId] });
      toast.success('Academic year updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update academic year:', error);
      toast.error(`Failed to update academic year: ${error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAcademicYear,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academic-years'] });
      toast.success('Academic year deleted successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to delete academic year:', error);
      toast.error(`Failed to delete academic year: ${error.message}`);
    }
  });

  return {
    createMutation,
    updateMutation,
    deleteMutation,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}

/**
 * Hook for getting exam schedules by academic year
 */
export function useExamSchedulesByAcademicYear(academicYearId?: string) {
  const { 
    data: schedules = [], 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['exam-schedules-by-academic-year', academicYearId],
    queryFn: () => getExamSchedulesByAcademicYear(academicYearId!),
    enabled: !!academicYearId,
  });

  return {
    schedules,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook for managing holidays
 */
export function useHolidaysByAcademicYear(academicYearId?: string) {
  const { 
    data: holidays = [], 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['holidays', academicYearId],
    queryFn: () => getHolidaysByAcademicYear(academicYearId!),
    enabled: !!academicYearId,
  });

  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: createHoliday,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['holidays', data.academicYearId] });
      toast.success('Holiday created successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to create holiday:', error);
      toast.error(`Failed to create holiday: ${error.message}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, request }: { id: string; request: UIHolidayUpdateRequest }) =>
      updateHoliday(id, request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['holidays', data.academicYearId] });
      toast.success('Holiday updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update holiday:', error);
      toast.error(`Failed to update holiday: ${error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteHoliday,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['holidays', academicYearId] });
      toast.success('Holiday deleted successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to delete holiday:', error);
      toast.error(`Failed to delete holiday: ${error.message}`);
    }
  });

  return {
    holidays,
    isLoading,
    error,
    refetch,
    createMutation,
    updateMutation,
    deleteMutation,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}

