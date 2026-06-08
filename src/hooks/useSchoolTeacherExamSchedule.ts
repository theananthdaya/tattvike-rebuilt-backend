import { useQuery } from '@tanstack/react-query';
import { getExamSchedulesForSchoolTeacher, UISchoolTeacherExamSchedule } from '@/services/schoolTeacherExamScheduleService';

/**
 * Hook for getting exam schedules with subject exams for school teacher
 */
export function useSchoolTeacherExamSchedule(teacherId?: string) {
  const { 
    data: examSchedules = [], 
    isLoading, 
    error,
    refetch
  } = useQuery<UISchoolTeacherExamSchedule[]>({
    queryKey: ['school-teacher-exam-schedules', teacherId],
    queryFn: () => getExamSchedulesForSchoolTeacher(teacherId!),
    enabled: !!teacherId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  return {
    examSchedules,
    isLoading,
    error,
    refetch,
  };
}
