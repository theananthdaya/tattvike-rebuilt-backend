import { examRepository } from '@/repositories/implementations/ExamRepositoryImpl';
import { examPracticeRepository } from '@/repositories/implementations/ExamPracticeRepositoryImpl';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { topicRepository } from '@/repositories/implementations/TopicRepositoryImpl';
import { getAllExamTopicProgress } from '@/services/ExamTopicService';
import { 
  SchoolGradeExamSchedule, 
  SchoolGradeExams, 
  SchoolGradeExamTopics 
} from '@/lib/types/dataModels';
import { UiExamAssessment, UiExamSubject, UiExamTopicsPageData, ExamTopicWithProgress, UISubjectExam, UISubjectExamCreateRequest, UISubjectExamUpdateRequest } from '@/lib/types/uiModels';

/**
 * Service for managing exam operations
 * Handles exam schedules, exam details, and exam topics
 */

/**
 * Assign a practice configuration to a subject exam (school_grade_exam).
 * One row per exam: if none exists, create one; otherwise update that row.
 * Used by school teacher on Exam Schedule screen.
 */
export async function assignPracticeConfigurationToSubjectExam(
  schoolGradeExamId: string,
  practiceConfigurationId: string
): Promise<void> {
  const practices = await examRepository.getSchoolGradeExamPracticesByExamId(schoolGradeExamId);
  if (practices.length === 0) {
    await examRepository.createSchoolGradeExamPractice({
      school_grade_exam_id: schoolGradeExamId,
      practice_configuration_id: practiceConfigurationId,
    });
  } else {
    await examRepository.updateExamPracticesConfiguration(
      schoolGradeExamId,
      practiceConfigurationId
    );
  }
}

/**
 * Get exam schedule by ID
 * @param examScheduleId The exam schedule ID
 * @returns The exam schedule or undefined if not found
 */
export async function getExamSchedule(examScheduleId: string): Promise<SchoolGradeExamSchedule | undefined> {
  console.log(`[getExamSchedule] Getting exam schedule for ID: ${examScheduleId}`);
  
  try {
    const schedule = await examRepository.getExamSchedule(examScheduleId);
    return schedule;
  } catch (error) {
    console.error('[getExamSchedule] Error:', error);
    return undefined;
  }
}

/**
 * Get subject exam details by subject exam ID
 * @param subjectExamId The school_grade_exams.id (subject exam ID)
 * @returns The subject exam details or undefined if not found
 */
export async function getExamDetails(subjectExamId: string): Promise<SchoolGradeExams | undefined> {
  console.log(`[getExamDetails] Getting subject exam details for ID: ${subjectExamId}`);
  
  try {
    const exam = await examRepository.getExamDetails(subjectExamId);
    return exam;
  } catch (error) {
    console.error('[getExamDetails] Error:', error);
    return undefined;
  }
}

/**
 * Get all exam topics for a specific subject exam
 * @param subjectExamId The school_grade_exams.id (subject exam ID)
 * @returns Array of exam topics
 */
export async function getExamTopics(subjectExamId: string): Promise<SchoolGradeExamTopics[]> {
  console.log(`[getExamTopics] Getting exam topics for subject exam ID: ${subjectExamId}`);
  
  try {
    const topics = await examRepository.getExamTopics(subjectExamId);
    return topics;
  } catch (error) {
    console.error('[getExamTopics] Error:', error);
    return [];
  }
}

/**
 * Get exam topic by ID
 * @param examTopicId The exam topic ID
 * @returns The exam topic or undefined if not found
 */
export async function getExamTopic(examTopicId: string): Promise<SchoolGradeExamTopics | undefined> {
  console.log(`[getExamTopic] Getting exam topic for ID: ${examTopicId}`);
  
  try {
    const topic = await examRepository.getExamTopic(examTopicId);
    return topic;
  } catch (error) {
    console.error('[getExamTopic] Error:', error);
    return undefined;
  }
}

/**
 * Get all exams for a school grade exam schedule
 * @param schoolGradeExamScheduleId The school grade exam schedule ID
 * @returns Array of exams
 */
export async function getExamsBySchoolGradeExamSchedule(schoolGradeExamScheduleId: string): Promise<SchoolGradeExams[]> {
  
  try {
    const exams = await examRepository.getExamsBySchoolGradeExamSchedule(schoolGradeExamScheduleId);
    return exams;
  } catch (error) {
    console.error('[getExamsBySchoolGrade] Error:', error);
    return [];
  }
}

/**
 * Get all exams for a school grade
 * @param schoolGradeId The school grade ID
 * @returns Array of exams
 */
export async function getExamsBySchoolGrade(schoolGradeId: string): Promise<SchoolGradeExams[]> {
  console.log(`[getExamsBySchoolGrade] Getting exams for school grade: ${schoolGradeId}`);
  let examSchedules: SchoolGradeExamSchedule[] = [];
  try {
    examSchedules = await getExamSchedulesBySchoolGrade(schoolGradeId);
  } catch (error) {
    console.error('[getExamsBySchoolGrade] Error:', error);
    return [];
  }
  if (!examSchedules) return [];
  let exams: SchoolGradeExams[] = [];
  const examScheduleIds = examSchedules.map(e => e.id);
  for (const examScheduleId of examScheduleIds) {
    console.log(`[getExamsBySchoolGrade] Getting exams for exam schedule: ${examScheduleId}`);
    try {
      const examsForSchedule = await getExamsBySchoolGradeExamSchedule(examScheduleId);
      exams = exams.concat(examsForSchedule);
    } catch (error) {
      console.error(`[getExamsBySchoolGrade] Error getting exams for exam schedule: ${examScheduleId}`, error);
    }
  }
  return exams;
}

/**
 * Get all exam schedules for a school grade
 * @param schoolGradeId The school grade ID
 * @returns Array of exam schedules
 */
export async function getExamSchedulesBySchoolGrade(schoolGradeId: string): Promise<SchoolGradeExamSchedule[]> {
  console.log(`[getExamSchedulesBySchoolGrade] Getting exam schedules for school grade ID: ${schoolGradeId}`);
  
  try {
    const schedules = await examRepository.getExamSchedulesBySchoolGrade(schoolGradeId);
    return schedules;
  } catch (error) {
    console.error('[getExamSchedulesBySchoolGrade] Error:', error);
    return [];
  }
}

/**
 * Get subject exam with subject details (including subject name)
 * @param examId The subject exam ID
 * @returns The subject exam with subject details or null if not found
 */
export async function getExamWithSubjectDetails(examId: string) {
  console.log(`[getExamWithSubjectDetails] Getting subject exam with subject details for ID: ${examId}`);
  
  try {
    // 1. Get subject exam details
    const exam = await getExamDetails(examId);
    if (!exam) {
      console.log(`[getExamWithSubjectDetails] Subject exam not found for ID: ${examId}`);
      return null;
    }
    
    // 2. Get school grade subject
    const schoolGradeSubject = await schoolRepository.getSchoolGradeSubjectById(exam.school_grade_subject_id || '');
    if (!schoolGradeSubject) {
      console.log(`[getExamWithSubjectDetails] School grade subject not found for ID: ${exam.school_grade_subject_id}`);
      return null;
    }
    
    // 3. Get board grade subject (contains the actual subject name)
    const boardGradeSubject = await boardRepository.getBoardGradeSubjectById(schoolGradeSubject.board_grade_subject_id || '');
    if (!boardGradeSubject) {
      console.log(`[getExamWithSubjectDetails] Board grade subject not found for ID: ${schoolGradeSubject.board_grade_subject_id}`);
      return null;
    }
    
    return {
      ...exam,
      subjectName: boardGradeSubject.title,
      subjectId: exam.school_grade_subject_id,
      boardGradeSubjectId: schoolGradeSubject.board_grade_subject_id
    };
  } catch (error) {
    console.error('[getExamWithSubjectDetails] Error:', error);
    return null;
  }
}

/**
 * Get subject exam progress summary for a user and subject exam
 * @param userId The user ID
 * @param examId The subject exam ID (school_grade_exam_id)
 * @returns Progress summary with revised and total topic counts and practiced count
 */
export async function getExamProgressSummary(userId: string, examId: string) {
  console.log(`[getExamProgressSummary] Getting progress summary for user ${userId}, subject exam ${examId}`);

  try {
    // Get all exam topics for this subject exam
    const examTopics = await getExamTopics(examId);
    const totalTopics = examTopics.length;

    // Get all exam topic progress
    const allProgress = await getAllExamTopicProgress(userId, examId);
    const revised = allProgress.filter((p) => p.status === 'Revised').length;

    // Get practice count from student_exam_practice via exam practices
    const practices = await examRepository.getSchoolGradeExamPracticesByExamId(examId);
    const practiceIds = practices.map((p) => p.id).filter(Boolean) as string[];
    const totalPractices = practiceIds.length;
    let practiced = 0;
    let practicedPassed = 0;
    if (practiceIds.length > 0) {
      const attempts = await examPracticeRepository.getExamPracticeAttemptsByUserAndPracticeIds(
        userId,
        practiceIds
      );
      practiced = attempts.length;
      // Use stored status when present, else fall back to 60% threshold for legacy rows
      practicedPassed = attempts.filter(
        (a) =>
          a.status === 'pass' ||
          (a.total_marks > 0 && a.marks / a.total_marks >= 0.6)
      ).length;
    }

    return {
      totalTopics,
      revised,
      practiced,
      practicedPassed,
      totalPractices,
    };
  } catch (error) {
    console.error('[getExamProgressSummary] Error:', error);
    return {
      totalTopics: 0,
      revised: 0,
      practiced: 0,
      practicedPassed: 0,
      totalPractices: 0,
    };
  }
}

/**
 * Get exam schedule with all subject exams and their details
 * @param examScheduleId The exam schedule ID
 * @returns Exam schedule with subject exams and their details
 */
export async function getExamScheduleWithSubjectDetails(examScheduleId: string) {
  console.log(`[getExamScheduleWithSubjectDetails] Getting exam schedule with subject details for ID: ${examScheduleId}`);
  
  try {
    // 1. Get exam schedule
    const examSchedule = await getExamSchedule(examScheduleId);
    if (!examSchedule) {
      console.log(`[getExamScheduleWithSubjectDetails] Exam schedule not found for ID: ${examScheduleId}`);
      return null;
    }
    
    // 2. Get all subject exams for this schedule
    const subjectExams = await getExamsBySchoolGradeExamSchedule(examScheduleId);
    
    // 3. Get subject details for each exam
    const subjectExamsWithDetails = await Promise.all(
      subjectExams.map(async (exam) => {
        const examWithDetails = await getExamWithSubjectDetails(exam.id);
        return examWithDetails;
      })
    );
    
    // Filter out any null results
    const validSubjectExams = subjectExamsWithDetails.filter(exam => exam !== null);
    
    return {
      ...examSchedule,
      subjectExams: validSubjectExams
    };
  } catch (error) {
    console.error('[getExamScheduleWithSubjectDetails] Error:', error);
    return null;
  }
}

/**
 * Get all exam schedules with subject details for a school grade
 * @param schoolGradeId The school grade ID
 * @returns Array of exam schedules with subject details
 */
export async function getExamSchedulesWithSubjectDetails(schoolGradeId: string) {
  console.log(`[getExamSchedulesWithSubjectDetails] Getting exam schedules with subject details for school grade: ${schoolGradeId}`);
  
  try {
    // 1. Get all exam schedules for this school grade
    const examSchedules = await getExamSchedulesBySchoolGrade(schoolGradeId);
    
    // 2. Get subject details for each schedule
    const schedulesWithDetails = await Promise.all(
      examSchedules.map(async (schedule) => {
        const scheduleWithDetails = await getExamScheduleWithSubjectDetails(schedule.id);
        return scheduleWithDetails;
      })
    );
    
    // Filter out any null results
    return schedulesWithDetails.filter(schedule => schedule !== null);
  } catch (error) {
    console.error('[getExamSchedulesWithSubjectDetails] Error:', error);
    return [];
  }
}

/**
 * Get exam assessments as UI models for the AssessmentsPage
 * This service method handles all business logic and transformations
 * 
 * Exam status logic:
 * - "upcoming": The next exam (first exam that hasn't ended yet)
 * - "future": Any exams after the upcoming exam
 * - "completed": Exams that have ended
 * 
 * @param schoolId The school ID
 * @param grade The grade
 * @param userId The user ID for progress tracking
 * @returns Array of UI exam assessment models
 */
export async function getExamAssessments(schoolId: string, grade: number, userId: string): Promise<UiExamAssessment[]> {
  console.log(`[getExamAssessments] Getting exam assessments for school ${schoolId}, grade ${grade}, user ${userId}`);
  
  try {
    // 1. Get the school grade record (filter by active status for students)
    const schoolGrade = await schoolRepository.getSchoolGradeBySchoolAndGradeByStatus(schoolId, grade, 'active');
    if (!schoolGrade) {
      return [];
    }
    
    // 2. Get all exam schedules with subject details for this school grade
    const examSchedulesWithDetails = await getExamSchedulesWithSubjectDetails(schoolGrade.id);
    
    if (!examSchedulesWithDetails.length) {
      return [];
    }

    // 3. Sort exam schedules by start date to determine upcoming vs future
    const sortedSchedules = [...examSchedulesWithDetails].sort((a, b) => {
      const aStart = new Date(a.start_date || '').getTime();
      const bStart = new Date(b.start_date || '').getTime();
      return aStart - bStart;
    });

    // Find the next upcoming exam (first one that hasn't ended yet)
    const now = new Date();
    let nextUpcomingIndex = -1;
    
    for (let i = 0; i < sortedSchedules.length; i++) {
      const endDate = new Date(sortedSchedules[i].end_date || '');
      if (endDate > now) {
        nextUpcomingIndex = i;
        break;
      }
    }

    // 4. Transform to UI models with all business logic in the service
    const uiExamAssessments: UiExamAssessment[] = await Promise.all(
      sortedSchedules.map(async (schedule, index) => {
        // Determine exam schedule status based on position relative to next upcoming
        let scheduleStatus: "upcoming" | "future" | "completed";
        
        if (nextUpcomingIndex === -1) {
          // All exams have ended
          scheduleStatus = "completed";
        } else if (index === nextUpcomingIndex) {
          // This is the next upcoming exam
          scheduleStatus = "upcoming";
        } else if (index < nextUpcomingIndex) {
          // This exam has ended
          scheduleStatus = "completed";
        } else {
          // This is a future exam (after the upcoming one)
          scheduleStatus = "future";
        }

        // Format date range
        const startDate = new Date(schedule.start_date || '').toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        });
        const endDate = new Date(schedule.end_date || '').toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
        const dateRange = `${startDate} - ${endDate}`;

        // Transform subject exams to UI models with all business logic
        const uiSubjects: UiExamSubject[] = await Promise.all(
          schedule.subjectExams.map(async (subjectExam) => {
            // Get progress for this subject exam
            const progress = await getExamProgressSummary(userId, subjectExam.id);
            
            // Format subject exam date
            const examDate = new Date(subjectExam.date || '').toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });

            // Determine subject status: completed requires all topics revised AND at least 2 practices passed (exam readiness)
            const requiredPassed = 2;
            let subjectStatus: "overdue" | "completed" | "in-progress" | "not-started" | undefined;
            if (progress.totalTopics === 0) {
              subjectStatus = "not-started";
            } else if (
              progress.revised === progress.totalTopics &&
              (progress.practicedPassed ?? 0) >= requiredPassed
            ) {
              subjectStatus = "completed";
            } else if (progress.revised > 0) {
              subjectStatus = "in-progress";
            } else {
              // Check if exam date has passed
              const examDateObj = new Date(subjectExam.date || '');
              const now = new Date();
              if (examDateObj < now) {
                subjectStatus = "overdue";
              } else {
                subjectStatus = "not-started";
              }
            }

            // Create UI model with all business logic applied
            return {
              // IDs for different purposes
              schoolGradeSubjectId: subjectExam.subjectId || '', // For navigation to subject view
              schoolGradeExamId: subjectExam.id || '', // For exam details and progress tracking
              boardGradeSubjectId: subjectExam.boardGradeSubjectId || '', // For getting subject name and details
              
              // Display data
              name: `${subjectExam.subjectName} (${examDate})`,
              examDate: examDate,
              
              // Progress data
              topicsRevised: {
                current: progress.revised,
                total: progress.totalTopics
              },
              practiced: {
                current: progress.practiced,
                total: Math.max(progress.totalPractices ?? 0, 2),
                passed: progress.practicedPassed ?? 0,
              },
              status: subjectStatus
            };
          })
        );

        // Create UI model with all business logic applied
        return {
          id: schedule.id,
          title: schedule.exam_name || '',
          dateRange: dateRange,
          startDate: schedule.start_date || undefined,
          endDate: schedule.end_date || undefined,
          subjects: uiSubjects,
          status: scheduleStatus
        };
      })
    );

    return uiExamAssessments;
  } catch (error) {
    console.error('[getExamAssessments] Error:', error);
    return [];
  }
}

/**
 * Get exam topics with progress for a specific subject exam as UI models
 * @param subjectExamId The school_grade_exams.id (subject exam ID)
 * @param userId The user ID for progress tracking
 * @returns Array of UI exam topic models with progress
 */
export async function getExamTopicsWithProgress(subjectExamId: string, userId: string): Promise<ExamTopicWithProgress[]> {
  console.log(`[getExamTopicsWithProgress] Getting exam topics with progress for subject exam ID: ${subjectExamId}`);
  
  try {
    // 1. Get all exam topics for this subject exam
    const examTopics = await getExamTopics(subjectExamId);
    if (!examTopics.length) {
      return [];
    }

    // 2. Get progress for all topics
    const allProgress = await getAllExamTopicProgress(userId, subjectExamId);

    // 3. Transform to UI models with topic details
    const topicsWithProgress: ExamTopicWithProgress[] = await Promise.all(
      examTopics.map(async (examTopic) => {
        // Get the underlying topic details (title, description, content)
        const topicDetails = await topicRepository.getTopicById(examTopic.board_grade_subject_lesson_topic_id || '');
        
        // Get progress for this specific topic
        const topicProgress = allProgress.find(p => p.school_grade_exam_topic_id === examTopic.id);
        const status = topicProgress?.status || 'Not Revised';

        if (!topicDetails) {
          console.warn(`[getExamTopicsWithProgress] Topic details not found for ID: ${examTopic.board_grade_subject_lesson_topic_id}`);
          return null;
        }

        return {
          // Topic content (from board_grade_subject_lesson_topics)
          id: topicDetails.id,
          title: topicDetails.title,
          description: topicDetails.description || '',
          content: topicDetails.content || '',
          order_number: topicDetails.order_number,
          
          // Exam-specific properties
          examTopicId: examTopic.id,
          examId: subjectExamId,
          examScheduleId: '', // Will be filled by caller
          
          // Exam-specific status
          status: status
        };
      })
    );

    // Filter out null values and return
    return topicsWithProgress.filter(topic => topic !== null) as ExamTopicWithProgress[];
  } catch (error) {
    console.error('[getExamTopicsWithProgress] Error:', error);
    return [];
  }
}

/**
 * Get complete exam topics page data as UI models
 * @param subjectExamId The school_grade_exams.id (subject exam ID)
 * @param examScheduleId The school_grade_exam_schedule.id (exam schedule ID)
 * @param userId The user ID for progress tracking
 * @returns Complete UI model for exam topics page
 */
export async function getExamTopicsPageData(
  subjectExamId: string, 
  examScheduleId: string, 
  userId: string
): Promise<UiExamTopicsPageData> {
  console.log(`[getExamTopicsPageData] Getting exam topics page data for subject exam ID: ${subjectExamId}, exam schedule ID: ${examScheduleId}`);
  
  try {
    // 1. Get subject exam details
    const subjectExam = await getExamDetails(subjectExamId);
    if (!subjectExam) {
      throw new Error(`Subject exam not found for ID: ${subjectExamId}`);
    }

    // 2. Get exam schedule details
    const examSchedule = await getExamSchedule(examScheduleId);
    if (!examSchedule) {
      throw new Error(`Exam schedule not found for ID: ${examScheduleId}`);
    }

    // 3. Get subject name
    const schoolGradeSubject = await schoolRepository.getSchoolGradeSubjectById(subjectExam.school_grade_subject_id || '');
    if (!schoolGradeSubject) {
      throw new Error(`School grade subject not found for ID: ${subjectExam.school_grade_subject_id}`);
    }

    const boardGradeSubject = await boardRepository.getBoardGradeSubjectById(schoolGradeSubject.board_grade_subject_id || '');
    if (!boardGradeSubject) {
      throw new Error(`Board grade subject not found for ID: ${schoolGradeSubject.board_grade_subject_id}`);
    }

    // 4. Get topics with progress
    const topics = await getExamTopicsWithProgress(subjectExamId, userId);
    
    // 5. Calculate progress
    const totalTopics = topics.length;
    const revisedTopics = topics.filter(topic => topic.status === 'Revised').length;
    const progressPercentage = totalTopics > 0 ? (revisedTopics / totalTopics) * 100 : 0;

    // 6. Format exam date
    const examDate = new Date(subjectExam.date || '').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    // 7. Add exam schedule ID to topics
    const topicsWithScheduleId = topics.map(topic => ({
      ...topic,
      examScheduleId: examScheduleId
    }));

    // 8. Return complete UI model
    return {
      subjectName: boardGradeSubject.title,
      examScheduleName: examSchedule.exam_name || '',
      examDate: examDate,
      progress: {
        revised: revisedTopics,
        total: totalTopics,
        percentage: progressPercentage
      },
      topics: topicsWithScheduleId
    };
  } catch (error) {
    console.error('[getExamTopicsPageData] Error:', error);
    throw error;
  }
}

/**
 * Get subject exams for an exam schedule with subject details
 * @param examScheduleId The exam schedule ID
 * @returns Array of subject exams with subject names
 */
export async function getSubjectExamsForSchedule(examScheduleId: string): Promise<UISubjectExam[]> {
  console.log(`[getSubjectExamsForSchedule] Getting subject exams for schedule: ${examScheduleId}`);
  
  try {
    const exams = await examRepository.getExamsBySchoolGradeExamSchedule(examScheduleId);
    
    // Enrich with subject and exam schedule details
    const enrichedExams = await Promise.all(
      exams.map(async (exam) => {
        // Get subject details
        const schoolSubject = await schoolRepository.getSchoolGradeSubjectById(exam.school_grade_subject_id || '');
        let subjectName = 'Unknown Subject';
        let grade: number | undefined;
        
        if (schoolSubject && schoolSubject.board_grade_subject_id) {
          const boardSubject = await boardRepository.getBoardGradeSubjectById(schoolSubject.board_grade_subject_id);
          subjectName = boardSubject?.title || 'Unknown Subject';
          
          // Get grade from school grade
          if (schoolSubject.school_grade_id) {
            const schoolGrade = await schoolRepository.getSchoolGradeById(schoolSubject.school_grade_id);
            grade = schoolGrade?.grade;
          }
        }
        
        // Get exam schedule name
        const examSchedule = await examRepository.getExamSchedule(examScheduleId);
        const examScheduleName = examSchedule?.exam_name || 'Unknown Exam';
        
        return {
          id: exam.id,
          schoolGradeExamScheduleId: exam.school_grade_exam_schedule_id || '',
          schoolGradeSubjectId: exam.school_grade_subject_id || '',
          date: exam.date,
          createdAt: exam.created_at || new Date().toISOString(),
          updatedAt: exam.updated_at || new Date().toISOString(),
          examScheduleName,
          subjectName,
          grade,
        } as UISubjectExam;
      })
    );
    
    return enrichedExams;
  } catch (error) {
    console.error('[getSubjectExamsForSchedule] Error:', error);
    return [];
  }
}

/**
 * Create a new subject exam
 * @param request The subject exam create request
 * @returns The created subject exam with details
 */
export async function createSubjectExam(request: UISubjectExamCreateRequest): Promise<UISubjectExam> {
  console.log(`[createSubjectExam] Creating subject exam for schedule: ${request.schoolGradeExamScheduleId}`);
  
  try {
    // Validate exam schedule exists
    const examSchedule = await examRepository.getExamSchedule(request.schoolGradeExamScheduleId);
    if (!examSchedule) {
      throw new Error('Exam schedule not found');
    }
    
    // Validate date is within exam schedule range
    const examDate = new Date(request.date);
    const scheduleStart = new Date(examSchedule.start_date);
    const scheduleEnd = new Date(examSchedule.end_date);
    
    if (examDate < scheduleStart || examDate > scheduleEnd) {
      throw new Error('Exam date must fall within the exam schedule date range');
    }
    
    // Validate subject exists
    const schoolSubject = await schoolRepository.getSchoolGradeSubjectById(request.schoolGradeSubjectId);
    if (!schoolSubject) {
      throw new Error('School subject not found');
    }
    
    // Check if subject exam already exists for this schedule
    const existingExams = await examRepository.getExamsBySchoolGradeExamSchedule(request.schoolGradeExamScheduleId);
    const duplicate = existingExams.find(
      exam => exam.school_grade_subject_id === request.schoolGradeSubjectId
    );
    
    if (duplicate) {
      throw new Error('Subject exam already exists for this exam schedule');
    }
    
    // Create the subject exam
    const exam = await examRepository.createSubjectExam({
      school_grade_exam_schedule_id: request.schoolGradeExamScheduleId,
      school_grade_subject_id: request.schoolGradeSubjectId,
      date: request.date,
    });
    
    // Get subject and exam schedule details for UI model
    const boardSubject = await boardRepository.getBoardGradeSubjectById(schoolSubject.board_grade_subject_id || '');
    const subjectName = boardSubject?.title || 'Unknown Subject';
    
    let grade: number | undefined;
    if (schoolSubject.school_grade_id) {
      const schoolGrade = await schoolRepository.getSchoolGradeById(schoolSubject.school_grade_id);
      grade = schoolGrade?.grade;
    }
    
    return {
      id: exam.id,
      schoolGradeExamScheduleId: exam.school_grade_exam_schedule_id || '',
      schoolGradeSubjectId: exam.school_grade_subject_id || '',
      date: exam.date,
      createdAt: exam.created_at || new Date().toISOString(),
      updatedAt: exam.updated_at || new Date().toISOString(),
      examScheduleName: examSchedule.exam_name,
      subjectName,
      grade,
    };
  } catch (error) {
    console.error('[createSubjectExam] Error:', error);
    throw error;
  }
}

/**
 * Update a subject exam
 * @param request The subject exam update request
 * @returns The updated subject exam with details
 */
export async function updateSubjectExam(request: UISubjectExamUpdateRequest): Promise<UISubjectExam> {
  console.log(`[updateSubjectExam] Updating subject exam: ${request.id}`);
  
  try {
    // Get existing exam
    const existingExam = await examRepository.getExamDetails(request.id);
    if (!existingExam) {
      throw new Error('Subject exam not found');
    }
    
    // If date is being updated, validate it's within exam schedule range
    if (request.date) {
      const examSchedule = await examRepository.getExamSchedule(existingExam.school_grade_exam_schedule_id || '');
      if (examSchedule) {
        const examDate = new Date(request.date);
        const scheduleStart = new Date(examSchedule.start_date);
        const scheduleEnd = new Date(examSchedule.end_date);
        
        if (examDate < scheduleStart || examDate > scheduleEnd) {
          throw new Error('Exam date must fall within the exam schedule date range');
        }
      }
    }
    
    // Update the exam
    const exam = await examRepository.updateSubjectExam(request.id, {
      date: request.date,
    });
    
    // Get details for UI model
    const schoolSubject = await schoolRepository.getSchoolGradeSubjectById(exam.school_grade_subject_id || '');
    const boardSubject = await boardRepository.getBoardGradeSubjectById(schoolSubject?.board_grade_subject_id || '');
    const subjectName = boardSubject?.title || 'Unknown Subject';
    
    const examSchedule = await examRepository.getExamSchedule(exam.school_grade_exam_schedule_id || '');
    const examScheduleName = examSchedule?.exam_name || 'Unknown Exam';
    
    let grade: number | undefined;
    if (schoolSubject?.school_grade_id) {
      const schoolGrade = await schoolRepository.getSchoolGradeById(schoolSubject.school_grade_id);
      grade = schoolGrade?.grade;
    }
    
    return {
      id: exam.id,
      schoolGradeExamScheduleId: exam.school_grade_exam_schedule_id || '',
      schoolGradeSubjectId: exam.school_grade_subject_id || '',
      date: exam.date,
      createdAt: exam.created_at || new Date().toISOString(),
      updatedAt: exam.updated_at || new Date().toISOString(),
      examScheduleName,
      subjectName,
      grade,
    };
  } catch (error) {
    console.error('[updateSubjectExam] Error:', error);
    throw error;
  }
}

/**
 * Delete a subject exam
 * @param examId The subject exam ID to delete
 */
export async function deleteSubjectExam(examId: string): Promise<void> {
  console.log(`[deleteSubjectExam] Deleting subject exam: ${examId}`);
  
  try {
    // Check if exam has topics mapped (warn but allow deletion)
    const topics = await examRepository.getExamTopics(examId);
    if (topics.length > 0) {
      console.warn(`[deleteSubjectExam] Warning: Subject exam has ${topics.length} topics mapped. Deleting anyway.`);
    }
    
    await examRepository.deleteSubjectExam(examId);
  } catch (error) {
    console.error('[deleteSubjectExam] Error:', error);
    throw error;
  }
}
