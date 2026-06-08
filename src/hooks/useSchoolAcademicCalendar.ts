import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  overrideAcademicCalendarForSchool,
  getAcademicCalendarForSchool,
  revertToBoardAcademicCalendar,
  updateSchoolAcademicYear,
  getExamSchedulesForSchool,
  createSchoolExamSchedule,
  updateSchoolExamSchedule,
  deleteSchoolExamSchedule,
  getHolidaysForSchool,
  createSchoolHoliday,
  updateSchoolHoliday,
  deleteSchoolHoliday,
} from '@/services/academicCalendarService';
import { 
  UIAcademicYear,
  UIAcademicYearUpdateRequest,
  UIAcademicCalendarSchedule,
  UIAcademicCalendarCreateRequest,
  UIAcademicCalendarUpdateRequest,
  UIHoliday,
  UIHolidayCreateRequest,
  UIHolidayUpdateRequest,
} from '@/lib/types/uiModels';

/**
 * Hook for getting academic calendar for school (with fallback)
 */
export function useAcademicCalendarForSchool(
  schoolGradeId?: string,
  academicYearName?: string
) {
  const { 
    data: academicYear, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['school-academic-calendar', schoolGradeId, academicYearName],
    queryFn: () => getAcademicCalendarForSchool(schoolGradeId!, academicYearName),
    enabled: !!schoolGradeId,
  });

  return {
    academicYear,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook for overriding board academic calendar for school
 */
export function useOverrideAcademicCalendarForSchool() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ 
      boardAcademicYearId, 
      schoolGradeId 
    }: { 
      boardAcademicYearId: string; 
      schoolGradeId: string;
    }) =>
      overrideAcademicCalendarForSchool(boardAcademicYearId, schoolGradeId),
    onSuccess: (data, variables) => {
      // Invalidate the academic calendar query using schoolGradeId (not boardGradeId)
      // Use prefix matching to catch all variations (with or without academicYearName)
      queryClient.invalidateQueries({ 
        queryKey: ['school-academic-calendar'],
        exact: false
      });
      // Also invalidate exam schedules and holidays queries
      queryClient.invalidateQueries({ 
        queryKey: ['school-exam-schedules'],
        exact: false
      });
      queryClient.invalidateQueries({ 
        queryKey: ['school-holidays'],
        exact: false
      });
      toast.success('Academic calendar overridden successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to override academic calendar:', error);
      toast.error(`Failed to override academic calendar: ${error.message}`);
    }
  });
}

/**
 * Hook for reverting to board academic calendar
 */
export function useRevertToBoardAcademicCalendar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ schoolGradeId, academicYearId }: { schoolGradeId: string; academicYearId: string }) =>
      revertToBoardAcademicCalendar(schoolGradeId, academicYearId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-academic-calendar', variables.schoolGradeId] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['school-exam-schedules', variables.academicYearId] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['school-holidays', variables.academicYearId] 
      });
      toast.success('Reverted to board template successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to revert to board academic calendar:', error);
      toast.error(`Failed to revert: ${error.message}`);
    }
  });
}

/**
 * Hook for updating school academic year
 */
export function useUpdateSchoolAcademicYear() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ 
      schoolGradeId, 
      academicYearId, 
      request 
    }: { 
      schoolGradeId: string; 
      academicYearId: string; 
      request: UIAcademicYearUpdateRequest;
    }) =>
      updateSchoolAcademicYear(schoolGradeId, academicYearId, request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-academic-calendar', data.boardGradeId] 
      });
      toast.success('Academic year updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update school academic year:', error);
      toast.error(`Failed to update academic year: ${error.message}`);
    }
  });
}

/**
 * Hook for getting exam schedules for school (with fallback)
 */
export function useSchoolExamSchedules(
  schoolGradeId?: string,
  academicYearId?: string
) {
  const { 
    data: examSchedules = [], 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['school-exam-schedules', schoolGradeId, academicYearId],
    queryFn: () => getExamSchedulesForSchool(schoolGradeId!, academicYearId!),
    enabled: !!schoolGradeId && !!academicYearId,
  });

  return {
    examSchedules,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook for creating school exam schedule
 */
export function useCreateSchoolExamSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ 
      schoolGradeId, 
      academicYearId, 
      request 
    }: { 
      schoolGradeId: string; 
      academicYearId: string; 
      request: UIAcademicCalendarCreateRequest;
    }) =>
      createSchoolExamSchedule(schoolGradeId, academicYearId, request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-exam-schedules', variables.schoolGradeId, variables.academicYearId] 
      });
      toast.success('Exam schedule created successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to create school exam schedule:', error);
      toast.error(`Failed to create exam schedule: ${error.message}`);
    }
  });
}

/**
 * Hook for updating school exam schedule
 */
export function useUpdateSchoolExamSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: UIAcademicCalendarUpdateRequest }) =>
      updateSchoolExamSchedule(id, request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-exam-schedules'] 
      });
      toast.success('Exam schedule updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update school exam schedule:', error);
      toast.error(`Failed to update exam schedule: ${error.message}`);
    }
  });
}

/**
 * Hook for deleting school exam schedule
 */
export function useDeleteSchoolExamSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSchoolExamSchedule,
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-exam-schedules'] 
      });
      toast.success('Exam schedule deleted successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to delete school exam schedule:', error);
      toast.error(`Failed to delete exam schedule: ${error.message}`);
    }
  });
}

/**
 * Hook for getting holidays for school (with fallback)
 */
export function useSchoolHolidays(
  schoolGradeId?: string,
  academicYearId?: string
) {
  const { 
    data: holidays = [], 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['school-holidays', schoolGradeId, academicYearId],
    queryFn: () => getHolidaysForSchool(schoolGradeId!, academicYearId!),
    enabled: !!schoolGradeId && !!academicYearId,
  });

  return {
    holidays,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook for creating school holiday
 */
export function useCreateSchoolHoliday() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ 
      schoolGradeId, 
      academicYearId, 
      request 
    }: { 
      schoolGradeId: string; 
      academicYearId: string; 
      request: UIHolidayCreateRequest;
    }) =>
      createSchoolHoliday(schoolGradeId, academicYearId, request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-holidays', variables.schoolGradeId, variables.academicYearId] 
      });
      toast.success('Holiday created successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to create school holiday:', error);
      toast.error(`Failed to create holiday: ${error.message}`);
    }
  });
}

/**
 * Hook for updating school holiday
 */
export function useUpdateSchoolHoliday() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: UIHolidayUpdateRequest }) =>
      updateSchoolHoliday(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-holidays'] 
      });
      toast.success('Holiday updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update school holiday:', error);
      toast.error(`Failed to update holiday: ${error.message}`);
    }
  });
}

/**
 * Hook for deleting school holiday
 */
export function useDeleteSchoolHoliday() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSchoolHoliday,
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ['school-holidays'] 
      });
      toast.success('Holiday deleted successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to delete school holiday:', error);
      toast.error(`Failed to delete holiday: ${error.message}`);
    }
  });
}
