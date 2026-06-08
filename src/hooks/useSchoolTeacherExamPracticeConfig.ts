import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getExamPracticeConfigurations } from '@/services/practiceConfigurationService';
import { assignPracticeConfigurationToSubjectExam } from '@/services/examService';
import { UIPracticeConfiguration } from '@/lib/types/uiModels';

/**
 * Hook for school teacher to list Exam practice configs and assign one to a subject exam.
 */
export function useSchoolTeacherExamPracticeConfig() {
  const queryClient = useQueryClient();

  const { data: examConfigs = [], isLoading: isLoadingConfigs } = useQuery<UIPracticeConfiguration[]>({
    queryKey: ['exam-practice-configurations'],
    queryFn: getExamPracticeConfigurations,
  });

  const assignMutation = useMutation({
    mutationFn: ({
      schoolGradeExamId,
      practiceConfigurationId,
    }: {
      schoolGradeExamId: string;
      practiceConfigurationId: string;
    }) => assignPracticeConfigurationToSubjectExam(schoolGradeExamId, practiceConfigurationId),
    onSuccess: (_, { schoolGradeExamId }) => {
      queryClient.invalidateQueries({ queryKey: ['school-teacher-exam-schedules'] });
    },
  });

  return {
    examConfigs,
    isLoadingConfigs,
    assignConfig: assignMutation.mutateAsync,
    isAssigning: assignMutation.isPending,
    assignError: assignMutation.error,
  };
}
