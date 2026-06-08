import { useQuery } from '@tanstack/react-query';
import { getSubjectsByGradeBySchoolByStatus } from '@/services/subjectService';
import { BoardGradeSubjects } from '@/lib/types/dataModels';

/**
 * Hook for fetching subjects by school and grade (student-facing)
 * Uses React Query for data fetching and caching
 */
export function useStudentSubjects(schoolId?: string, grade?: number) {
  const {
    data,
    isLoading,
    error
  } = useQuery<BoardGradeSubjects[]>({
    queryKey: ['subjects-by-school-grade', schoolId, grade],
    queryFn: () => getSubjectsByGradeBySchoolByStatus(schoolId!, grade!, 'active'),
    enabled: !!schoolId && grade != null,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return { 
    data: data || null, 
    isLoading, 
    error: error as Error | null 
  };
}

