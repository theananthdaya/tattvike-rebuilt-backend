import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { getExamAssessments } from '@/services/examService';
import { UiExamAssessment } from '@/lib/types/uiModels';

export interface DashboardExamProgress {
  id: string;
  name: string;
  date: string;
  daysRemaining: number;
  subjectsProgress: {
    subject: string;
    subjectId: string; // school_grade_subject_id (for subject identification)
    examId: string; // school_grade_exam_id (for progress tracking)
    revised: { current: number; total: number };
    practiced: { current: number; total: number; passed?: number };
  }[];
}

export function useNextUpcomingExam() {
  const { profile, user } = useAuth();
  const [data, setData] = useState<DashboardExamProgress | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!profile?.school_id || !profile?.grade || !user?.id) {
      setData(null);
      return;
    }

    const fetchNextUpcomingExam = async () => {
      setIsLoading(true);
      try {
        // Get all exam assessments
        const examAssessments = await getExamAssessments(profile.school_id, profile.grade, user.id);
        
        // Find the next upcoming exam
        const upcomingExams = examAssessments.filter(exam => exam.status === "upcoming");
        const nextExam = upcomingExams[0]; // First upcoming exam is the next one
        
        if (!nextExam) {
          setData(null);
          setError(null);
          return;
        }

        // Calculate days remaining for the exam schedule
        const today = new Date();
        const examStartDate = new Date(nextExam.subjects[0]?.examDate || '');
        const daysRemaining = Math.ceil((examStartDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

        // Transform to dashboard format
        const dashboardExam: DashboardExamProgress = {
          id: nextExam.id,
          name: nextExam.title,
          date: nextExam.dateRange,
          daysRemaining: Math.max(0, daysRemaining),
          subjectsProgress: nextExam.subjects.map(subject => ({
            subject: subject.name.replace(/ \(.*\)$/, ''), // Remove date from name
            subjectId: subject.schoolGradeSubjectId, // school_grade_subject_id (for subject identification)
            examId: subject.schoolGradeExamId, // school_grade_exam_id (for progress tracking)
            revised: subject.topicsRevised,
            practiced: subject.practiced
          }))
        };

        setData(dashboardExam);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch next upcoming exam'));
        setData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNextUpcomingExam();
  }, [profile?.school_id, profile?.grade, user?.id]);

  return { data, isLoading, error };
} 