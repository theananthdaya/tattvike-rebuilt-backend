import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTopicWithProgress, updateTopicStatus } from '@/services/topicService';
import { recordTopicPractice, recordTopicPracticeAnswers } from '@/services/quizService';
import { useAuth } from './useAuth';
import { TopicWithProgress } from '@/lib/types/uiModels';
import { toast } from 'sonner';

// Export the TopicWithProgress type for components to use
export type { TopicWithProgress };

/**
 * Hook for fetching and managing a topic with its associated progress data
 */
export function useTopicWithProgress(topicId: string | undefined) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: topicData, isLoading, error } = useQuery({
    queryKey: ['topic-with-progress', user?.id, topicId],
    queryFn: () => (user?.id && topicId) ? getTopicWithProgress(user.id, topicId) : null,
    enabled: !!user?.id && !!topicId,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ status, practiceAttempts }: { status: TopicWithProgress['status'], practiceAttempts?: number }) => {
      if (!user?.id || !topicId) throw new Error("User ID and Topic ID are required");
      return updateTopicStatus(user.id, topicId, status, practiceAttempts);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topic-with-progress', user?.id, topicId] });
    }
  });

  const handlePracticeComplete = async (score: number, total: number, practiceAnswers: Array<{
    questionId: string;
    textAnswer?: string;
    optionAnswer?: number;
    isCorrect: "Correct" | "Partial" | "Wrong";
    explanation?: string;
    suggestedTopicId?: string;
    marks: number;
  }>) => {
    if (!topicData || !user?.id || !topicId) return;

    const passed = score / total >= 0.6; // 60% passing threshold
    const newPracticeAttempts = topicData.practiceAttempts + 1;
    const totalQuestions = practiceAnswers.length;
    try {
      // Record the practice attempt
      const practice = await recordTopicPractice(
        user.id,
        topicId,
        newPracticeAttempts,
        totalQuestions,
        total,
        score,
        score
      );

      // Record the practice answers
      await recordTopicPracticeAnswers(practice.id, practiceAnswers);

      if (passed) {
        let newStatus: TopicWithProgress['status'] = topicData.status;

        if (newPracticeAttempts === 1) {
          newStatus = "Practice 1";
          toast.success("First practice assessment completed!", {
            description: `You scored ${score}/${total}. Complete one more practice to master this topic.`
          });
        } else if (newPracticeAttempts >= 2) {
          newStatus = "Practiced";
          toast.success("You've mastered this topic!", {
            description: `You scored ${score}/${total}. You've completed all required practice assessments.`
          });
        }

        updateStatusMutation.mutate({ status: newStatus, practiceAttempts: newPracticeAttempts });
      } else {
        toast.error("Practice assessment not passed", {
          description: `You scored ${score}/${total}. You need at least 60% to pass. Try again!`
        });
      }
    } catch (error) {
      console.error('Error recording practice:', error);
      toast.error("Failed to record practice attempt", {
        description: "Please try again later."
      });
    }
  };

  return {
    topicData,
    isLoading,
    error,
    updateTopicStatus: (status: TopicWithProgress['status']) => updateStatusMutation.mutate({ status }),
    handlePracticeComplete
  };
}
