import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { 
  getTeacherSubjectsWithExams,
  getExamTopicsForSubjectExam,
  getAvailableTopicsForMapping,
  addTopicToExam,
  removeTopicFromExam
} from '@/services/teacherExamTopicService';
import { 
  TeacherSubjectWithExams,
  TeacherExamTopic,
  AvailableTopicForMapping
} from '@/lib/types/uiModels';

export function useTeacherExamTopicManagement(subjectExamId?: string, boardSubjectId?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const teacherId = user?.id;

  // Get teacher's subjects with exams
  const { data: teacherSubjects, isLoading: subjectsLoading, error: subjectsError } = useQuery({
    queryKey: ['teacher-subjects-with-exams', teacherId],
    queryFn: () => getTeacherSubjectsWithExams(teacherId!),
    enabled: !!teacherId
  });

  // Get exam topics for selected subject exam
  const { data: examTopics, isLoading: topicsLoading, error: topicsError, refetch: refetchExamTopics } = useQuery({
    queryKey: ['exam-topics-for-subject', subjectExamId, teacherId],
    queryFn: () => getExamTopicsForSubjectExam(subjectExamId!, teacherId!),
    enabled: !!teacherId && !!subjectExamId
  });

  // Get available topics for mapping
  const { data: availableTopics, isLoading: availableTopicsLoading, error: availableTopicsError } = useQuery({
    queryKey: ['available-topics-for-mapping', boardSubjectId, subjectExamId],
    queryFn: () => getAvailableTopicsForMapping(boardSubjectId!, subjectExamId!),
    enabled: !!boardSubjectId && !!subjectExamId
  });

  // Add topic mutation
  const addTopicMutation = useMutation({
    mutationFn: ({ boardTopicId }: { boardTopicId: string }) => 
      addTopicToExam(teacherId!, user?.full_name || '', subjectExamId!, boardTopicId),
    onSuccess: () => {
      refetchExamTopics();
      queryClient.invalidateQueries({ queryKey: ['available-topics-for-mapping'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-subjects-with-exams'] });
    }
  });

  // Remove topic mutation
  const removeTopicMutation = useMutation({
    mutationFn: (examTopicId: string) => removeTopicFromExam(teacherId!, examTopicId),
    onSuccess: () => {
      refetchExamTopics();
      queryClient.invalidateQueries({ queryKey: ['available-topics-for-mapping'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-subjects-with-exams'] });
    },
    onError: (error: Error) => {
      console.error('[useTeacherExamTopicManagement] Error removing topic:', error);
      toast.error('Failed to remove topic', {
        description: error.message
      });
    }
  });

  return {
    // Data
    teacherSubjects,
    examTopics,
    availableTopics,
    
    // Loading states
    isLoading: subjectsLoading || topicsLoading || availableTopicsLoading,
    isAddingTopic: addTopicMutation.isPending,
    isRemovingTopic: removeTopicMutation.isPending,
    
    // Error states
    subjectsError,
    topicsError,
    availableTopicsError,
    addTopicError: addTopicMutation.error,
    removeTopicError: removeTopicMutation.error,
    
    // Actions
    addTopic: addTopicMutation.mutate,
    removeTopic: removeTopicMutation.mutate,
    
    // Utilities
    refetchExamTopics
  };
}

// Helper hook for managing selected subject and exam
export function useTeacherSubjectExamSelection() {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [selectedBoardSubjectId, setSelectedBoardSubjectId] = useState<string | null>(null);

  const { teacherSubjects, isLoading, subjectsError } = useTeacherExamTopicManagement(selectedExamId, selectedBoardSubjectId);

  // Get the selected subject
  const selectedSubject = useMemo(() => {
    if (!selectedSubjectId || !teacherSubjects) return null;
    return teacherSubjects.find(subject => subject.id === selectedSubjectId);
  }, [selectedSubjectId, teacherSubjects]);

  // Get the selected exam
  const selectedExam = useMemo(() => {
    if (!selectedExamId || !selectedSubject) return null;
    return selectedSubject.exams.find(exam => exam.id === selectedExamId);
  }, [selectedExamId, selectedSubject]);

  // Update board subject ID when subject changes
  useEffect(() => {
    if (selectedSubject) {
      setSelectedBoardSubjectId(selectedSubject.boardSubjectId);
    }
  }, [selectedSubject]);

      return {
      selectedSubjectId,
      setSelectedSubjectId,
      selectedExamId,
      setSelectedExamId,
      selectedBoardSubjectId,
      teacherSubjects,
      isLoading,
      error: subjectsError,
      selectedSubject,
      selectedExam
    };
}

// New hook for exam selection with topic counts and upcoming exam detection
export function useTeacherExamSelection() {
  const [selectedExamScheduleId, setSelectedExamScheduleId] = useState<string | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [selectedBoardSubjectId, setSelectedBoardSubjectId] = useState<string | null>(null);

  const { teacherSubjects, isLoading, subjectsError } = useTeacherExamTopicManagement(selectedExamId, selectedBoardSubjectId);

  // Group subjects by exam schedule
  const subjectsByExamSchedule = useMemo(() => {
    if (!teacherSubjects) return [];

    const examScheduleMap = new Map<string, {
      examScheduleId: string;
      examName: string;
      examDate: string;
      isUpcoming: boolean;
      subjects: Array<{
        id: string;
        title: string;
        grade: number;
        boardSubjectId: string;
        examId: string;
        topicCount: number;
      }>;
    }>();

    teacherSubjects.forEach(subject => {
      subject.exams.forEach(exam => {
        const examDate = new Date(exam.examDate);
        const now = new Date();
        const isUpcoming = examDate >= now;

        if (!examScheduleMap.has(exam.examScheduleId)) {
          examScheduleMap.set(exam.examScheduleId, {
            examScheduleId: exam.examScheduleId,
            examName: exam.examName,
            examDate: exam.examDate,
            isUpcoming,
            subjects: []
          });
        }

        const examSchedule = examScheduleMap.get(exam.examScheduleId)!;
        examSchedule.subjects.push({
          id: subject.id,
          title: subject.title,
          grade: subject.grade,
          boardSubjectId: subject.boardSubjectId,
          examId: exam.id,
          topicCount: exam.topics.length // This will be updated with real data
        });
      });
    });

    // Sort by date (upcoming first, then past)
    return Array.from(examScheduleMap.values()).sort((a, b) => {
      if (a.isUpcoming && !b.isUpcoming) return -1;
      if (!a.isUpcoming && b.isUpcoming) return 1;
      return new Date(a.examDate).getTime() - new Date(b.examDate).getTime();
    });
  }, [teacherSubjects]);

  // Auto-select upcoming exam if none selected
  useEffect(() => {
    if (!selectedExamScheduleId && subjectsByExamSchedule.length > 0) {
      const upcomingExam = subjectsByExamSchedule.find(schedule => schedule.isUpcoming);
      if (upcomingExam) {
        setSelectedExamScheduleId(upcomingExam.examScheduleId);
      } else {
        // If no upcoming exam, select the first one
        setSelectedExamScheduleId(subjectsByExamSchedule[0].examScheduleId);
      }
    }
  }, [subjectsByExamSchedule, selectedExamScheduleId]);

  // Get selected exam schedule
  const selectedExamSchedule = useMemo(() => {
    if (!selectedExamScheduleId) return null;
    return subjectsByExamSchedule.find(schedule => schedule.examScheduleId === selectedExamScheduleId);
  }, [selectedExamScheduleId, subjectsByExamSchedule]);

  // Get selected subject
  const selectedSubject = useMemo(() => {
    if (!selectedSubjectId || !selectedExamSchedule) return null;
    return selectedExamSchedule.subjects.find(subject => subject.id === selectedSubjectId);
  }, [selectedSubjectId, selectedExamSchedule]);

  // Update board subject ID when subject changes
  useEffect(() => {
    if (selectedSubject) {
      setSelectedBoardSubjectId(selectedSubject.boardSubjectId);
      setSelectedExamId(selectedSubject.examId);
    }
  }, [selectedSubject]);

  return {
    // Data
    subjectsByExamSchedule,
    selectedExamSchedule,
    selectedSubject,
    selectedExamId,
    selectedBoardSubjectId,
    
    // State setters
    setSelectedExamScheduleId,
    setSelectedSubjectId,
    
    // Loading and error states
    isLoading,
    error: subjectsError,
    
    // Computed values
    isExamPast: selectedExamSchedule ? !selectedExamSchedule.isUpcoming : false
  };
} 