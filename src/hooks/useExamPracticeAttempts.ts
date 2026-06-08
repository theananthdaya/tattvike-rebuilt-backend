import { useQuery } from '@tanstack/react-query';
import { getExamPracticeAttempts, getExamPracticeResult } from '@/services/examPracticeService';
import { useAuth } from '@/hooks/useAuth';
import { UiExamPracticeAttempt, UiExamPracticeResult } from '@/lib/types/uiModels';

interface UseExamPracticeAttemptsProps {
  examId: string | undefined;
}

export function useExamPracticeAttempts({ examId }: UseExamPracticeAttemptsProps) {
  const { user } = useAuth();

  // Get all practice attempts for this exam
  const { data: attempts = [], isLoading, error } = useQuery({
    queryKey: ['exam-practice-attempts', user?.id, examId],
    queryFn: () => getExamPracticeAttempts(user?.id || '', examId || ''),
    enabled: !!user?.id && !!examId,
  });

  // Get detailed results for each attempt
  const { data: attemptResults = [] } = useQuery({
    queryKey: ['exam-practice-results', attempts.map(a => a.id)],
    queryFn: async () => {
      const results = await Promise.all(
        attempts.map(attempt => getExamPracticeResult(attempt.id))
      );
      return results.filter((result): result is UiExamPracticeResult => result !== null);
    },
    enabled: attempts.length > 0,
  });

  // Calculate statistics
  const stats = {
    totalAttempts: attempts.length,
    passedAttempts: attempts.filter(a => a.isPassed).length,
    averageScore: attempts.length > 0 
      ? Math.round(attempts.reduce((sum, a) => sum + a.scorePercentage, 0) / attempts.length)
      : 0,
    bestScore: attempts.length > 0 
      ? Math.max(...attempts.map(a => a.scorePercentage))
      : 0,
    latestAttempt: attempts.length > 0 ? attempts[attempts.length - 1] : null,
  };

  // Get next attempt number
  const nextAttemptNumber = attempts.length + 1;

  // Check if user has passed at least one attempt
  const hasPassed = attempts.some(a => a.isPassed);

  // Get improvement trend
  const improvementTrend = attempts.length >= 2 
    ? attempts[attempts.length - 1].scorePercentage - attempts[0].scorePercentage
    : 0;

  return {
    attempts,
    attemptResults,
    stats,
    nextAttemptNumber,
    hasPassed,
    improvementTrend,
    isLoading,
    error,
  };
} 