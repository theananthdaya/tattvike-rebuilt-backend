import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { toast } from 'sonner';
import { 
  getAllExamTopicProgress,
  updateExamTopicProgress, 
  markExamTopicAsRevised,
  areAllExamTopicsRevised 
} from '@/services/ExamTopicService';
import { ExamTopicStatusType } from '@/lib/types/dataModels';
import { useState, useEffect } from 'react';
import { getExamTopicsWithProgress } from '../services/examService';
import { ExamTopicWithProgress } from '../lib/types/uiModels';

// Hook for fetching exam data
export const useExam = (examId: string) => {
  const { user } = useAuth();
  
  // This would fetch the exam details from the API
  const { data, isLoading, error } = useQuery({
    queryKey: ['exam', examId],
    queryFn: () => ({ title: `Exam ${examId}`, date: new Date().toISOString() }),
    enabled: !!examId,
  });
  
  return { data, isLoading, error };
};

// Hook for fetching exam topics progress
export const useExamTopicsProgress = (examId: string) => {
  const { user } = useAuth();
  
  // This would fetch the exam topics progress from the API
  const { data, isLoading, error } = useQuery({
    queryKey: ['exam-topics-progress', user?.id, examId],
    queryFn: () => [],
    enabled: !!examId && !!user?.id,
  });
  
  return { topicsProgress: data, isLoading, error };
};

interface UseExamTopicsReturn {
  examTopics: ExamTopicWithProgress[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useExamTopics = (schoolGradeExamId: string): UseExamTopicsReturn => {
  const { user } = useAuth();
  const [examTopics, setExamTopics] = useState<ExamTopicWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExamTopics = async () => {
    try {
      setLoading(true);
      setError(null);
      const topics = await getExamTopicsWithProgress(schoolGradeExamId, user?.id || '');
      setExamTopics(topics);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch exam topics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (schoolGradeExamId && user?.id) {
      fetchExamTopics();
    }
  }, [schoolGradeExamId, user?.id]);

  const refetch = () => {
    fetchExamTopics();
  };

  return {
    examTopics,
    loading,
    error,
    refetch
  };
};
