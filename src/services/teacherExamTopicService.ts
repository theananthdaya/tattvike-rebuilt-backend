import { examRepository } from '@/repositories/implementations/ExamRepositoryImpl';
import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { topicRepository } from '@/repositories/implementations/TopicRepositoryImpl';
import { subjectRepository } from '@/repositories/implementations/SubjectRepositoryImpl';
import { 
  TeacherSubjectWithExams, 
  TeacherSubjectExam, 
  TeacherExamTopic,
  AvailableTopicForMapping 
} from '@/lib/types/uiModels';

/**
 * Get all subjects taught by teacher with their exams
 */
export async function getTeacherSubjectsWithExams(teacherId: string): Promise<TeacherSubjectWithExams[]> {
  try {
    // 1. Get teacher's subjects
    const teacherSubjects = await subjectRepository.getSubjectsByTeacherId(teacherId);
    
    // 2. Filter to only 'assigned' or 'in_use' status subjects (same as teaching schedule)
    const activeSubjects = teacherSubjects.filter(
      subject => subject.status === 'in_use' || subject.status === 'assigned'
    );
    
    // 3. For each subject, get board subject details and exams
    const subjectsWithExams = await Promise.all(
      activeSubjects.map(async (subject) => {
        // Get board subject details
        const boardSubject = await boardRepository.getBoardGradeSubjectById(subject.board_grade_subject_id!);
        
        // Get subject exams
        const subjectExams = await examRepository.getSubjectExamsBySubjectId(subject.id);
        
        // Transform to UI model
        // Get exam schedule details and topic counts for each exam
        const examSchedules = await Promise.all(
          subjectExams.map(exam => 
            examRepository.getExamSchedule(exam.school_grade_exam_schedule_id!)
          )
        );

        // Get topic counts for each exam
        const examTopics = await Promise.all(
          subjectExams.map(exam => 
            examRepository.getExamTopicsBySubjectExamId(exam.id)
          )
        );

        const teacherSubjectExam: TeacherSubjectExam[] = subjectExams.map((exam, index) => ({
          id: exam.id,
          examName: examSchedules[index]?.exam_name || '',
          examDate: exam.date,
          examScheduleId: exam.school_grade_exam_schedule_id!,
          topics: examTopics[index]?.map(topic => ({
            id: topic.id,
            topicTitle: '', // Will be populated when needed
            topicDescription: '',
            mappedByUserId: topic.mapped_by_user_id || '',
            mappedByName: topic.mapped_by_name || '',
            isOwnedByCurrentTeacher: false, // Will be determined when needed
            boardTopicId: topic.board_grade_subject_lesson_topic_id || ''
          })) || []
        }));

        return {
          id: subject.id,
          title: boardSubject?.title || '',
          description: boardSubject?.description || '',
          boardSubjectId: subject.board_grade_subject_id!,
          grade: 0, // TODO: Get grade from board_grade_subject_id relationship
          exams: teacherSubjectExam
        };
      })
    );

    return subjectsWithExams;
  } catch (error) {
    console.error('[teacherExamTopicService] Error getting teacher subjects with exams:', error);
    throw error;
  }
}

/**
 * Get exam topics for a specific subject exam with ownership info
 */
export async function getExamTopicsForSubjectExam(
  subjectExamId: string, 
  currentTeacherId: string
): Promise<TeacherExamTopic[]> {
  try {
    // 1. Get exam topics for this subject exam
    const examTopics = await examRepository.getExamTopicsBySubjectExamId(subjectExamId);
    
    // 2. Get board topic details for each exam topic
    const topicsWithDetails = await Promise.all(
      examTopics.map(async (examTopic) => {
        const boardTopic = await topicRepository.getTopicById(examTopic.board_grade_subject_lesson_topic_id!);
        
        return {
          id: examTopic.id,
          topicTitle: boardTopic?.title || '',
          topicDescription: boardTopic?.description || '',
          mappedByUserId: examTopic.mapped_by_user_id!,
          mappedByName: examTopic.mapped_by_name || '',
          isOwnedByCurrentTeacher: examTopic.mapped_by_user_id === currentTeacherId,
          boardTopicId: examTopic.board_grade_subject_lesson_topic_id!
        };
      })
    );

    return topicsWithDetails;
  } catch (error) {
    console.error('[teacherExamTopicService] Error getting exam topics for subject exam:', error);
    throw error;
  }
}

/**
 * Get available topics for mapping to an exam (topics not yet mapped)
 */
export async function getAvailableTopicsForMapping(boardSubjectId: string, subjectExamId: string): Promise<AvailableTopicForMapping[]> {
  try {
    // 1. Get all topics for this board subject
    const allBoardTopics = await topicRepository.getTopicsByBoardSubjectId(boardSubjectId);
    
    // 2. Get already mapped topics for this exam
    const mappedTopics = await examRepository.getExamTopicsBySubjectExamId(subjectExamId);
    const mappedTopicIds = new Set(mappedTopics.map(topic => topic.board_grade_subject_lesson_topic_id));
    
    // 3. Filter out already mapped topics
    const availableTopics = allBoardTopics.filter(topic => !mappedTopicIds.has(topic.id));
    
    // 4. Transform to UI model
    return availableTopics.map(topic => ({
      id: topic.id,
      title: topic.title,
      description: topic.description,
      lessonTitle: '', // TODO: Get lesson title from board_grade_subject_lesson_id
      orderNumber: topic.order_number || 0
    }));
  } catch (error) {
    console.error('[teacherExamTopicService] Error getting available topics for mapping:', error);
    throw error;
  }
}

/**
 * Add topic to exam (with teacher ownership)
 */
export async function addTopicToExam(
  teacherId: string,
  teacherName: string,
  subjectExamId: string,
  boardTopicId: string
): Promise<TeacherExamTopic> {
  try {
    const examTopic = await examRepository.addExamTopicForTeacher(teacherId, {
      school_grade_exam_id: subjectExamId,
      board_grade_subject_lesson_topic_id: boardTopicId,
      mapped_by_user_id: teacherId,
      mapped_by_name: teacherName
    });

    // Return as UI model
    const boardTopic = await topicRepository.getTopicById(boardTopicId);
    return {
      id: examTopic.id,
      topicTitle: boardTopic?.title || '',
      topicDescription: boardTopic?.description || '',
      mappedByUserId: examTopic.mapped_by_user_id!,
      mappedByName: examTopic.mapped_by_name || '',
      isOwnedByCurrentTeacher: true,
      boardTopicId: examTopic.board_grade_subject_lesson_topic_id!
    };
  } catch (error) {
    console.error('[teacherExamTopicService] Error adding topic to exam:', error);
    throw error;
  }
}

/**
 * Remove topic from exam (with ownership validation)
 */
export async function removeTopicFromExam(teacherId: string, examTopicId: string): Promise<void> {
  try {
    await examRepository.removeExamTopicForTeacher(teacherId, examTopicId);
  } catch (error) {
    console.error('[teacherExamTopicService] Error removing topic from exam:', error);
    throw error;
  }
} 