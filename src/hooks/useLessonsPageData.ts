import { useQuery } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { getLessonsPageData } from '@/services/subjectService';
import { UiLessonsPageData } from '@/lib/types/uiModels';

/**
 * Hook for fetching complete lessons page data
 * Returns subject details, lessons with progress, and overall progress
 */
export function useLessonsPageData(subjectId: string | undefined) {
  const { user } = useAuth();

  return useQuery<UiLessonsPageData>({
    queryKey: ['lessons-page-data', user?.id, subjectId],
    queryFn: () => {
      if (!user?.id || !subjectId) {
        throw new Error('User ID and Subject ID are required');
      }
      return getLessonsPageData(subjectId, user.id);
    },
    enabled: !!user?.id && !!subjectId,
  });
}
