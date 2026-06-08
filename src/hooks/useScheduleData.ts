import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getExamAssessments } from "@/services/examService";
import type {
  ExamPeriod,
  SubjectExam,
  ActionReminder,
  CalendarEvent,
} from "@/components/schedule/ScheduleCalendar";

export interface SubjectExamWithProgress extends SubjectExam {
  progress: {
    revision: { completed: number; total: number };
    practice: { completed: number; total: number; passed?: number };
  };
  examScheduleId: string;
}

export interface ScheduleData {
  examPeriods: ExamPeriod[];
  subjectExams: SubjectExamWithProgress[];
  actionReminders: ActionReminder[];
  events: CalendarEvent[];
}

/**
 * Fetches exam schedules with subject details and progress, mapped to calendar events
 * and action reminders for the Schedule page.
 */
export function useScheduleData() {
  const { profile, user } = useAuth();
  const [data, setData] = useState<ScheduleData>({
    examPeriods: [],
    subjectExams: [],
    actionReminders: [],
    events: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!profile?.school_id || !profile?.grade || !user?.id) {
      setData({
        examPeriods: [],
        subjectExams: [],
        actionReminders: [],
        events: [],
      });
      return;
    }

    const fetch = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const assessments = await getExamAssessments(
          profile.school_id,
          profile.grade,
          user.id
        );

        const examPeriods: ExamPeriod[] = [];
        const subjectExams: SubjectExamWithProgress[] = [];
        const actionReminders: ActionReminder[] = [];

        for (const schedule of assessments) {
          const startDate = schedule.startDate
            ? new Date(schedule.startDate)
            : null;
          const endDate = schedule.endDate
            ? new Date(schedule.endDate)
            : null;
          if (startDate && endDate && !isNaN(startDate.getTime()) && !isNaN(endDate.getTime())) {
            examPeriods.push({
              id: schedule.id,
              title: schedule.title,
              startDate,
              endDate,
              type: "examPeriod",
            });
          }

          for (const subject of schedule.subjects) {
            const subjectName = subject.name.replace(/ \(.*\)$/, "").trim();
            const examDateStr = subject.examDate;
            const examDate = examDateStr ? new Date(examDateStr) : new Date();
            if (isNaN(examDate.getTime())) continue;

            const examWithProgress: SubjectExamWithProgress = {
              id: subject.schoolGradeExamId,
              title: `${schedule.title} – ${subjectName}`,
              subject: subjectName,
              date: examDate,
              type: "subjectExam",
              progress: {
                revision: {
                  completed: subject.topicsRevised.current,
                  total: subject.topicsRevised.total,
                },
                practice: {
                  completed: subject.practiced.current,
                  total: subject.practiced.total,
                  passed: subject.practiced.passed ?? 0,
                },
              },
              examScheduleId: schedule.id,
            };
            subjectExams.push(examWithProgress);

            const totalTopics = subject.topicsRevised.total;
            const revised = subject.topicsRevised.current;
            const practicedTotal = subject.practiced.total;
            const passed = subject.practiced.passed ?? 0;
            const requiredPassed = Math.min(2, practicedTotal);
            const needsRevision = totalTopics > 0 && revised < totalTopics;
            const needsPractice = practicedTotal > 0 && passed < requiredPassed;

            if (needsRevision) {
              actionReminders.push({
                id: `revise-${subject.schoolGradeExamId}`,
                title: `${subjectName} revision`,
                description: `${totalTopics - revised} topics left to revise for ${schedule.title}`,
                date: examDate,
                dueInDays: Math.max(
                  0,
                  Math.ceil((examDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                ),
                type: "action",
                status: "pending",
                relatedTo: subject.schoolGradeExamId,
                actionPath: `/exam-topics/${schedule.id}/${subject.schoolGradeExamId}`,
              });
            }
            if (needsPractice && revised >= totalTopics) {
              actionReminders.push({
                id: `practice-${subject.schoolGradeExamId}`,
                title: `${subjectName} practice`,
                description: `Pass at least ${requiredPassed} practice(s) (${passed}/${practicedTotal} passed) for ${schedule.title}`,
                date: examDate,
                dueInDays: Math.max(
                  0,
                  Math.ceil((examDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                ),
                type: "action",
                status: "pending",
                relatedTo: subject.schoolGradeExamId,
                actionPath: `/exam-practice/${subject.schoolGradeExamId}`,
              });
            }
          }
        }

        const events: CalendarEvent[] = [
          ...examPeriods,
          ...subjectExams,
          ...actionReminders,
        ];

        setData({
          examPeriods,
          subjectExams,
          actionReminders,
          events,
        });
      } catch (err) {
        setError(
          err instanceof Error ? err : new Error("Failed to load schedule data")
        );
        setData({
          examPeriods: [],
          subjectExams: [],
          actionReminders: [],
          events: [],
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetch();
  }, [profile?.school_id, profile?.grade, user?.id]);

  return { data, isLoading, error };
}
