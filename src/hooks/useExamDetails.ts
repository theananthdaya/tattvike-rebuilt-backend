import { useQuery } from '@tanstack/react-query';
import { 
  getExamSchedule, 
  getExamDetails, 
  getExamTopics,
  getExamsBySchoolGrade,
  getExamSchedulesBySchoolGrade,
  getExamWithSubjectDetails
} from '@/services/examService';
import { 
  SchoolGradeExamSchedule, 
  SchoolGradeExams, 
  SchoolGradeExamTopics 
} from '@/lib/types/dataModels';

/**
 * Hook for managing exam details and schedules
 */

/**
 * Hook to get exam schedule by ID
 */
export function useExamSchedule(examScheduleId: string) {
  return useQuery({
    queryKey: ['exam-schedule', examScheduleId],
    queryFn: () => getExamSchedule(examScheduleId),
    enabled: !!examScheduleId,
  });
}

/**
 * Hook to get subject exam details by subject exam ID
 */
export function useExamDetails(subjectExamId: string) {
  return useQuery({
    queryKey: ['exam-details', subjectExamId],
    queryFn: () => getExamDetails(subjectExamId),
    enabled: !!subjectExamId,
  });
}

/**
 * Hook to get subject exam details with subject name by subject exam ID
 */
export function useExamDetailsWithSubject(subjectExamId: string) {
  return useQuery({
    queryKey: ['exam-details-with-subject', subjectExamId],
    queryFn: () => getExamWithSubjectDetails(subjectExamId),
    enabled: !!subjectExamId,
  });
}

/**
 * Hook to get all exam topics for a specific subject exam
 */
export function useExamTopics(subjectExamId: string) {
  return useQuery({
    queryKey: ['exam-topics', subjectExamId],
    queryFn: () => getExamTopics(subjectExamId),
    enabled: !!subjectExamId,
  });
}

/**
 * Hook to get all exams for a school grade
 */
export function useExamsBySchoolGrade(schoolGradeId: string) {
  return useQuery({
    queryKey: ['exams-by-school-grade', schoolGradeId],
    queryFn: () => getExamsBySchoolGrade(schoolGradeId),
    enabled: !!schoolGradeId,
  });
}

/**
 * Hook to get all exam schedules for a school grade
 */
export function useExamSchedulesBySchoolGrade(schoolGradeId: string) {
  return useQuery({
    queryKey: ['exam-schedules-by-school-grade', schoolGradeId],
    queryFn: () => getExamSchedulesBySchoolGrade(schoolGradeId),
    enabled: !!schoolGradeId,
  });
} 