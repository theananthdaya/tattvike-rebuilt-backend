import { subjectRepository } from '@/repositories/implementations/SubjectRepositoryImpl';
import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import { getTopics } from './topicService';
import { BoardGradeSubjects, BoardGradeSubjectLessons, StudentTopicProgress } from '@/lib/types/dataModels';
import { UiLessonsPageData, LessonWithProgress, TopicWithProgress, UIBoardSubjectCreateRequest, UIBoardSubjectUpdateRequest, UITopic } from '@/lib/types/uiModels';
import { mapUiBoardSubjectCreateRequestToDbSubject, mapUiBoardSubjectUpdateRequestToDbSubject } from '@/lib/utils/dataMappers';
import { supabase } from '@/lib/supabase';
import { TopicStatusType } from '@/lib/types/dataModels';

// Get all subjects for a grade - removed pass-through, use subjectRepository.getSubjects() directly
// Get subject details by ID - removed pass-through, use subjectRepository.getSubjectById() directly

// Get a specific lesson - removed pass-through, use subjectRepository.getLessonById() directly



export async function getSubjectsByGradeBySchoolByStatus(schoolId: string, grade: number, status: 'active' | 'inactive' | null): Promise<BoardGradeSubjects[]> {
  // 1. Get the school_grade record (filter by active status for students)
  const schoolGrade = await schoolRepository.getSchoolGradeBySchoolAndGradeByStatus(schoolId, grade, status);
  if (!schoolGrade) return [];

  // 2. Get all school_grade_subjects for this school_grade (filter by 'assigned' status)
  const schoolGradeSubjects = await schoolRepository.getSchoolGradeSubjectsBySchoolGradeIdByStatus(schoolGrade.id, 'assigned');
  if (!schoolGradeSubjects.length) return [];

  // 3. For each, get the board_grade_subject details
  const subjectIds = schoolGradeSubjects
    .map(sgs => sgs.board_grade_subject_id)
    .filter((id): id is string => !!id);

  if (!subjectIds.length) return [];

  // 4. Fetch all board_grade_subjects in one go
  return boardRepository.getBoardGradeSubjectsByIds(subjectIds);
}

export async function getAllProgressForSubject(userId: string, subjectId: string): Promise<StudentTopicProgress[]> {
  // Fetch all topics for the subject
  const lessons = await subjectRepository.getLessons(subjectId);
  const lessonIds = lessons.map(l => l.id);
  let allTopics: UITopic[] = [];
  for (const lessonId of lessonIds) {
    const topics = await getTopics(lessonId);
    allTopics = allTopics.concat(topics);
  }
  // Fetch all progress for the user
  const allProgress = await subjectRepository.getAllProgressForSubject(userId, subjectId);
  // Filter progress to only those topics in this subject
  const topicIds = new Set(allTopics.map(t => t.id));
  return allProgress.filter(p => p.board_grade_subject_lesson_topic_id && topicIds.has(p.board_grade_subject_lesson_topic_id));
}



export async function getSubjectProgressSummary(userId: string, subjectId: string) {
  // Fetch all topics for the subject
  const lessons = await subjectRepository.getLessons(subjectId);
  const lessonIds = lessons.map(l => l.id);
  let allTopics: UITopic[] = [];
  for (const lessonId of lessonIds) {
    const topics = await getTopics(lessonId);
    allTopics = allTopics.concat(topics);
  }
  const totalTopics = allTopics.length;
  const allProgress = await getAllProgressForSubject(userId, subjectId);
  const taught = allProgress.filter(p => p.status === 'Taught' || p.status === 'Revision' || p.status === 'Revised' || p.status === 'Practice 1' || p.status === 'Practiced').length;
  const revised = allProgress.filter(p => p.status === 'Revised' || p.status === 'Practice 1' || p.status === 'Practiced').length;
  const practiced = allProgress.filter(p => p.status === 'Practiced').length;
  return {
    totalTopics,
    taught,
    revised,
    practiced,
  };
}

/**
 * Get complete lessons page data as UI models
 * @param subjectId The board_grade_subjects.id
 * @param userId The user ID for progress tracking
 * @returns Complete UI model for lessons page
 */
export async function getLessonsPageData(
  subjectId: string, 
  userId: string
): Promise<UiLessonsPageData> {
  console.log(`[getLessonsPageData] Getting lessons page data for subject ID: ${subjectId}`);
  
  try {
    // 1. Get subject details
    const subject = await subjectRepository.getSubjectById(subjectId);
    if (!subject) {
      throw new Error(`Subject not found for ID: ${subjectId}`);
    }

    // 2. Get lessons for the subject
    const lessons = await subjectRepository.getLessons(subjectId);
    
    // 3. Get topics for each lesson
    const topicsByLesson: Record<string, UITopic[]> = {};
    for (const lesson of lessons) {
      topicsByLesson[lesson.id] = await getTopics(lesson.id);
    }

    // 4. Get all progress for this subject
    const allProgress = await getAllProgressForSubject(userId, subjectId);

    // 5. Transform lessons to UI models with progress
    const lessonsWithProgress: LessonWithProgress[] = await Promise.all(
      lessons.map(async (lesson) => {
        const lessonTopics = topicsByLesson[lesson.id] || [];
        const progressForLesson = lessonTopics.map(topic =>
          allProgress.find(p => p.board_grade_subject_lesson_topic_id === topic.id)
        ).filter(Boolean);

        const taughtTopics = progressForLesson.filter(p =>
          p?.status === "Taught" || p?.status === "Revision" ||
          p?.status === "Revised" || p?.status === "Practice 1" ||
          p?.status === "Practiced"
        ).length;

        const revisedTopics = progressForLesson.filter(p =>
          p?.status === "Revised" || p?.status === "Practice 1" ||
          p?.status === "Practiced"
        ).length;

        const practicedTopics = progressForLesson.filter(p =>
          p?.status === "Practiced"
        ).length;

        const dueForRevision = progressForLesson.some(p => p?.status === "Revision");
        const overallPercentage = lessonTopics.length > 0 ? (taughtTopics / lessonTopics.length) * 100 : 0;

        // Transform topics to TopicWithProgress
        const topicsWithProgress = lessonTopics.map(topic => {
          const topicProgress = allProgress.find(p => p.board_grade_subject_lesson_topic_id === topic.id);
          return {
            id: topic.id,
            title: topic.title,
            description: topic.description || '',
            content: topic.content || '',
            order_number: topic.order,
            status: (topicProgress?.status as TopicStatusType) || "Not Started",
            practiceAttempts: topicProgress?.practice_attempts || 0,
          };
        });

        return {
          id: lesson.id,
          title: lesson.title,
          description: lesson.description || '',
          orderNumber: lesson.order_number,
          taughtTopics,
          totalTopics: lessonTopics.length,
          revisedTopics,
          practicedTopics,
          dueForRevision,
          overallPercentage,
          topics: topicsWithProgress
        };
      })
    );

    // 6. Calculate overall progress
    const totalLessons = lessons.length;
    const lessonsCompleted = lessonsWithProgress.filter(lesson => 
      lesson.taughtTopics === lesson.totalTopics && lesson.totalTopics > 0
    ).length;
    const overallProgressPercentage = totalLessons > 0 ? (lessonsCompleted / totalLessons) * 100 : 0;

    // 6. Get board grade to get the grade number
    let grade = 'Unknown';
    let board = 'Unknown';
    
    if (subject.board_grade_id) {
      try {
        const { data: boardGrade, error } = await supabase
          .from('board_grades')
          .select(`
            grade,
            board:boards(title)
          `)
          .eq('id', subject.board_grade_id)
          .single();
        
        if (!error && boardGrade) {
          grade = boardGrade.grade?.toString() || 'Unknown';
          board = boardGrade.board?.[0]?.title || 'Unknown';
        }
      } catch (error) {
        console.warn('[getLessonsPageData] Could not fetch board grade details:', error);
      }
    }

    // 7. Return complete UI model
    return {
      subjectName: subject.title,
      subjectDescription: subject.description || '',
      grade,
      board,
      overallProgress: {
        lessonsCompleted,
        totalLessons,
        percentage: overallProgressPercentage
      },
      lessons: lessonsWithProgress
    };
  } catch (error) {
    console.error('[getLessonsPageData] Error:', error);
    throw error;
  }
}

// Platform Teacher Board Subject Management Methods

/**
 * Create a new board subject for Platform Teacher
 */
export async function createBoardSubject(request: UIBoardSubjectCreateRequest): Promise<BoardGradeSubjects> {
  try {
    // Validate request
    if (!request.title.trim()) {
      throw new Error('Subject title is required');
    }
    
    if (!request.boardGradeId.trim()) {
      throw new Error('Board grade ID is required');
    }
    
    if (request.order < 1) {
      throw new Error('Order must be at least 1');
    }

    // Verify board grade exists
    const boardGrade = await boardRepository.getBoardGradeById(request.boardGradeId);
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    // Create the subject using data mapper
    const subjectData = mapUiBoardSubjectCreateRequestToDbSubject(request);
    const subject = await subjectRepository.createBoardSubject(subjectData);

    return subject;
  } catch (error) {
    console.error('[subjectService] Error creating board subject:', error);
    throw error;
  }
}

/**
 * Update a board subject for Platform Teacher
 */
export async function updateBoardSubject(request: UIBoardSubjectUpdateRequest): Promise<BoardGradeSubjects> {
  try {
    // Validate request
    if (request.title && !request.title.trim()) {
      throw new Error('Subject title cannot be empty');
    }
    
    if (request.order && request.order < 1) {
      throw new Error('Order must be at least 1');
    }

    // Update the subject using data mapper
    const subjectData = mapUiBoardSubjectUpdateRequestToDbSubject(request);
    const subject = await subjectRepository.updateBoardSubject(request.id, subjectData);

    return subject;
  } catch (error) {
    console.error('[subjectService] Error updating board subject:', error);
    throw error;
  }
}

// Get subjects assigned to a platform teacher - removed pass-through, use subjectRepository.getSubjectsByPlatformTeacher() directly
// Update subject status - removed pass-through, use subjectRepository.updateSubjectStatus() directly

