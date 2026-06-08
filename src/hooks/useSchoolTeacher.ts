import { useQuery } from '@tanstack/react-query';
import { getSchoolTeacherAssignedSubjects } from '@/services/schoolUserManagementService';
import { UISchoolSubject } from '@/lib/types/uiModels';

/**
 * Hook for getting assigned subjects for school teacher (status='in_use')
 */
export function useSchoolTeacherSubjects(teacherId?: string) {
  const { 
    data: subjects = [], 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['school-teacher-subjects', teacherId],
    queryFn: () => getSchoolTeacherAssignedSubjects(teacherId!),
    enabled: !!teacherId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  return {
    subjects,
    isLoading,
    error,
    refetch,
  };
}
