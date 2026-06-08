import { examRepository } from '@/repositories/implementations/ExamRepositoryImpl';
import { subjectRepository } from '@/repositories/implementations/SubjectRepositoryImpl';
import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import { topicRepository } from '@/repositories/implementations/TopicRepositoryImpl';
import { practiceConfigurationRepository } from '@/repositories/implementations/PracticeConfigurationRepositoryImpl';
import { SchoolGradeExams, SchoolGradeExamSchedule } from '@/lib/types/dataModels';

/**
 * UI model for exam schedule with subject exams for school teacher
 */
export interface UISchoolTeacherExamSchedule {
  id: string;
  examName: string;
  startDate: string;
  endDate: string;
  subjectExams: UISchoolTeacherSubjectExam[];
}

export interface UISchoolTeacherSubjectExam {
  id: string;
  subjectName: string;
  date: string;
  topics: UISchoolTeacherExamTopic[];
  status: 'upcoming' | 'completed' | 'cancelled';
  /** Practice configuration ID if assigned (from first practice slot). */
  practiceConfigurationId?: string | null;
  /** Summary for display e.g. "10 questions, 45 marks, 60 min". */
  practiceConfigurationSummary?: string | null;
}

export interface UISchoolTeacherExamTopic {
  id: string;
  topicTitle: string;
}

/**
 * Get exam schedules with subject exams for a school teacher
 * Only includes exams for subjects the teacher is assigned to
 */
export async function getExamSchedulesForSchoolTeacher(teacherId: string): Promise<UISchoolTeacherExamSchedule[]> {
  try {
    // 1. Get teacher's assigned subjects
    const teacherSubjects = await subjectRepository.getSubjectsByTeacherId(teacherId);
    
    // 2. Filter to only 'assigned' or 'in_use' status subjects
    const activeSubjects = teacherSubjects.filter(
      subject => subject.status === 'in_use' || subject.status === 'assigned'
    );

    if (activeSubjects.length === 0) {
      return [];
    }

    // 3. Get all subject exams for these subjects
    const allSubjectExams: Array<{ exam: SchoolGradeExams; subjectId: string }> = [];
    
    for (const subject of activeSubjects) {
      const subjectExams = await examRepository.getSubjectExamsBySubjectId(subject.id);
      for (const exam of subjectExams) {
        allSubjectExams.push({ exam, subjectId: subject.id });
      }
    }

    if (allSubjectExams.length === 0) {
      return [];
    }

    // 4. Group by exam schedule
    const scheduleMap = new Map<string, Array<{ exam: SchoolGradeExams; subjectId: string }>>();
    
    for (const { exam, subjectId } of allSubjectExams) {
      if (exam.school_grade_exam_schedule_id) {
        const scheduleId = exam.school_grade_exam_schedule_id;
        if (!scheduleMap.has(scheduleId)) {
          scheduleMap.set(scheduleId, []);
        }
        scheduleMap.get(scheduleId)!.push({ exam, subjectId });
      }
    }

    // 5. Build UI models
    const examSchedules: UISchoolTeacherExamSchedule[] = [];

    for (const [scheduleId, exams] of scheduleMap.entries()) {
      const examSchedule = await examRepository.getExamSchedule(scheduleId);
      if (!examSchedule) continue;

      // Get subject exams with details
      const subjectExams: UISchoolTeacherSubjectExam[] = await Promise.all(
        exams.map(async ({ exam, subjectId }) => {
          // Get subject name
          const schoolSubject = await schoolRepository.getSchoolGradeSubjectById(subjectId);
          let subjectName = 'Unknown Subject';
          
          if (schoolSubject && schoolSubject.board_grade_subject_id) {
            const boardSubject = await boardRepository.getBoardGradeSubjectById(schoolSubject.board_grade_subject_id);
            subjectName = boardSubject?.title || 'Unknown Subject';
          }

          // Get exam topics
          const examTopics = await examRepository.getExamTopicsBySubjectExamId(exam.id);
          const topics: UISchoolTeacherExamTopic[] = await Promise.all(
            examTopics.map(async (topic) => {
              let topicTitle = 'Unknown Topic';
              if (topic.board_grade_subject_lesson_topic_id) {
                const boardTopic = await topicRepository.getTopicById(topic.board_grade_subject_lesson_topic_id);
                topicTitle = boardTopic?.title || 'Unknown Topic';
              }
              return {
                id: topic.id,
                topicTitle,
              };
            })
          );

          // Determine status
          const examDate = new Date(exam.date);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          examDate.setHours(0, 0, 0, 0);
          
          let status: 'upcoming' | 'completed' | 'cancelled' = 'upcoming';
          if (examDate < today) {
            status = 'completed';
          }

          // Practice configuration (from first practice slot)
          let practiceConfigurationId: string | null = null;
          let practiceConfigurationSummary: string | null = null;
          const practices = await examRepository.getSchoolGradeExamPracticesByExamId(exam.id);
          const configId = practices[0]?.practice_configuration_id;
          if (configId) {
            const config = await practiceConfigurationRepository.getPracticeConfigurationById(configId);
            if (config && config.type === 'Exam') {
              practiceConfigurationId = configId;
              const totalQuestions =
                (config.no_of_1mark_questions ?? 0) +
                (config.no_of_2mark_questions ?? 0) +
                (config.no_of_5mark_questions ?? 0) +
                (config.no_of_10mark_questions ?? 0) +
                (config.no_of_15mark_questions ?? 0);
              practiceConfigurationSummary = `${totalQuestions} questions, ${config.total_marks} marks, ${config.total_time ?? 0} min`;
            }
          }

          return {
            id: exam.id,
            subjectName,
            date: exam.date,
            topics,
            status,
            practiceConfigurationId: practiceConfigurationId ?? undefined,
            practiceConfigurationSummary: practiceConfigurationSummary ?? undefined,
          };
        })
      );

      // Sort subject exams by date
      subjectExams.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      examSchedules.push({
        id: examSchedule.id,
        examName: examSchedule.exam_name,
        startDate: examSchedule.start_date,
        endDate: examSchedule.end_date,
        subjectExams,
      });
    }

    // Sort exam schedules by start date
    examSchedules.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    return examSchedules;
  } catch (error) {
    console.error('[schoolTeacherExamScheduleService] Error getting exam schedules for school teacher:', error);
    throw error;
  }
}
