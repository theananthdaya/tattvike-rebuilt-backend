import { useQuery } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { getExamTopicsPageData } from '@/services/examService';
import { UiExamTopicsPageData } from '@/lib/types/uiModels';

/**
 * Hook for fetching complete exam topics page data
 * Returns exam schedule name, subject exam date, and topics with progress
 */
export function useExamTopicsPageData(
  subjectExamId: string | undefined,
  examScheduleId: string | undefined
) {
  const { user } = useAuth();

  return useQuery<UiExamTopicsPageData>({
    queryKey: ['exam-topics-page-data', user?.id, subjectExamId, examScheduleId],
    queryFn: () => {
      if (!user?.id || !subjectExamId || !examScheduleId) {
        throw new Error('User ID, subject exam ID, and exam schedule ID are required');
      }
      return getExamTopicsPageData(subjectExamId, examScheduleId, user.id);
    },
    enabled: !!user?.id && !!subjectExamId && !!examScheduleId,
  });
} 