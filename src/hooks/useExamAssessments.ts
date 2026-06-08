import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { getExamAssessments } from '@/services/examService';
import { UiExamAssessment } from '@/lib/types/uiModels';

export function useExamAssessments() {
  const { profile, user } = useAuth();
  const [data, setData] = useState<UiExamAssessment[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!profile?.school_id || !profile?.grade || !user?.id) {
      setData(null);
      return;
    }

    const fetchExamAssessments = async () => {
      setIsLoading(true);
      try {
        // Call service that returns UI models
        const examAssessments = await getExamAssessments(profile.school_id, profile.grade, user.id);
        setData(examAssessments);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch exam assessments'));
        setData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchExamAssessments();
  }, [profile?.school_id, profile?.grade, user?.id]);

  return { data, isLoading, error };
} 