import { 
  createBoardSubject as createSubject,
  updateBoardSubject as updateSubject
} from './subjectService';
import { getTopics } from './topicService';
import { getTopicConcepts } from './conceptService';
import { getProfile } from './profileService';
import { subjectRepository } from '@/repositories/implementations/SubjectRepositoryImpl';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { 
  UIPlatformTeacherDashboard, 
  UIBoardSubjectSummary, 
  UIBoardSubjectOverview, 
  UIBoardSubjectCreateRequest, 
  UIBoardSubjectUpdateRequest 
} from '@/lib/types/uiModels';
import { BoardGradeSubjects } from '@/lib/types/dataModels';
import { 
  mapDbBoardSubjectToUIBoardSubject,
  mapDbLessonToUILesson,
  mapDbTopicToUITopic,
  mapDbConceptToUIConcept
} from '@/lib/utils/dataMappers';

/**
 * Service for Platform Teacher business logic
 * Orchestrates operations across different entity services
 */

/**
 * Get dashboard summary for Platform Teacher
 */
export async function getDashboardSummary(platformTeacherId: string): Promise<UIPlatformTeacherDashboard> {
  try {
    // Get assigned subjects
    const subjects = await subjectRepository.getSubjectsByPlatformTeacher(platformTeacherId);
    
    // Calculate dashboard metrics
    const totalSubjects = subjects.length;
    // TODO: When status field is added to database, use: subjects.filter(s => s.status === 'published').length
    const publishedSubjects = 0; // Placeholder until status field is added
    
    // TODO: Get total questions count from question service when implemented
    const totalQuestions = 0; // Placeholder for now
    
    return {
      totalSubjects,
      totalQuestions,
      publishedSubjects
    };
  } catch (error) {
    console.error('[PlatformTeacherService] Error getting dashboard summary:', error);
    throw error;
  }
}

/**
 * Get assigned board subjects for Platform Teacher
 */
export async function getAssignedBoardSubjects(platformTeacherId: string): Promise<UIBoardSubjectSummary[]> {
  try {
    const subjects = await subjectRepository.getSubjectsByPlatformTeacher(platformTeacherId);
    
    // Transform to UI models with board and grade information
    const summaries: UIBoardSubjectSummary[] = await Promise.all(
      subjects.map(async (subject) => {
        const uiSubject = mapDbBoardSubjectToUIBoardSubject(subject);
        
        // Populate board and grade display values
        let boardTitle = undefined;
        let grade = undefined;
        
        if (subject.board_grade_id) {
          const boardGrade = await boardRepository.getBoardGradeById(subject.board_grade_id);
          if (boardGrade) {
            grade = boardGrade.grade;
            if (boardGrade.board_id) {
              const boardData = await boardRepository.getBoardById(boardGrade.board_id);
              if (boardData) {
                boardTitle = boardData.title;
              }
            }
          }
        }
        
        return {
          ...uiSubject,
          boardTitle,
          grade,
          totalTopics: 0, // TODO: Calculate from lessons
          totalConcepts: 0, // TODO: Calculate from topics
        };
      })
    );
    
    return summaries;
  } catch (error) {
    console.error('[PlatformTeacherService] Error getting assigned board subjects:', error);
    throw error;
  }
}

/**
 * Get board subject overview with lessons and topics
 */
export async function getBoardSubjectOverview(platformTeacherId: string, subjectId: string): Promise<UIBoardSubjectOverview> {
  try {
    // Verify the subject is assigned to this platform teacher
    const assignedSubjects = await subjectRepository.getSubjectsByPlatformTeacher(platformTeacherId);
    const isAssigned = assignedSubjects.some(s => s.id === subjectId);
    
    if (!isAssigned) {
      throw new Error('Subject not assigned to this platform teacher');
    }

    // Get subject details
    const subject = await subjectRepository.getSubjectById(subjectId);
    if (!subject) {
      throw new Error('Subject not found');
    }

    // Convert subject to UI model
    const uiSubject = mapDbBoardSubjectToUIBoardSubject(subject);

    // Get board and grade information
    let boardTitle = 'Unknown';
    let grade = 0;
    if (subject.board_grade_id) {
      const boardGrade = await boardRepository.getBoardGradeById(subject.board_grade_id);
      if (boardGrade) {
        grade = boardGrade.grade;
        if (boardGrade.board_id) {
          const boardData = await boardRepository.getBoardById(boardGrade.board_id);
          if (boardData) {
            boardTitle = boardData.title;
          }
        }
      }
    }

    // Get lessons for this subject
    const lessons = await subjectRepository.getLessons(subjectId);
    
    // Transform lessons to UI models
    const lessonContents = await Promise.all(
      lessons.map(async (lesson) => {
        const topics = await getTopics(lesson.id);
        
        // Transform topics to UI models with concepts
        const topicContents = await Promise.all(
          topics.map(async (topic) => {
            const concepts = await getTopicConcepts(topic.id);
            // concepts is already UIConcept[], no mapping needed
            
            return {
              topic: topic, // Already a UITopic, no mapping needed
              concepts: concepts, // Already UIConcept[], no mapping needed
              totalConcepts: concepts.length,
              status: topic.status,
              order: topic.order // UI model uses 'order' not 'order_number'
            };
          })
        );
        
        return {
          lesson: mapDbLessonToUILesson(lesson),
          topics: topicContents,
          totalTopics: topicContents.length,
          status: lesson.status,
          order: lesson.order_number
        };
      })
    );

    // Calculate totals
    const totalTopics = lessonContents.reduce((sum, lesson) => sum + lesson.totalTopics, 0);
    const totalConcepts = lessonContents.reduce((sum, lesson) => 
      sum + lesson.topics.reduce((topicSum, topic) => topicSum + topic.totalConcepts, 0), 0
    );

    // Return as UIBoardSubjectOverview (extends UIBoardSubjectSummary)
    return {
      ...uiSubject,
      boardTitle,
      grade,
      lessons: lessonContents,
      totalTopics,
      totalConcepts,
    };
  } catch (error) {
    console.error('[PlatformTeacherService] Error getting board subject overview:', error);
    throw error;
  }
}

/**
 * Mark subject as complete (Platform Teacher workflow)
 */
export async function markSubjectComplete(platformTeacherId: string, subjectId: string): Promise<void> {
  try {
    // Verify the subject is assigned to this platform teacher
    const assignedSubjects = await subjectRepository.getSubjectsByPlatformTeacher(platformTeacherId);
    const isAssigned = assignedSubjects.some(s => s.id === subjectId);
    
    if (!isAssigned) {
      throw new Error('Subject not assigned to this platform teacher');
    }

    // Validate all lessons are active before marking subject as complete
    const lessons = await subjectRepository.getLessons(subjectId);
    const inactiveLessons = lessons.filter(l => l.status !== 'active');
    
    if (inactiveLessons.length > 0) {
      const lessonTitles = inactiveLessons.map(l => l.title).join(', ');
      throw new Error(`Cannot mark subject as complete. The following lessons are not active: ${lessonTitles}`);
    }

    // Update subject status to complete
    await subjectRepository.updateSubjectStatus(subjectId, 'complete');
  } catch (error) {
    console.error('[PlatformTeacherService] Error marking subject complete:', error);
    throw error;
  }
}

/**
 * Mark subject as published (Platform Teacher workflow)
 */
export async function markSubjectPublished(platformTeacherId: string, subjectId: string): Promise<void> {
  try {
    // Verify the subject is assigned to this platform teacher
    const assignedSubjects = await subjectRepository.getSubjectsByPlatformTeacher(platformTeacherId);
    const isAssigned = assignedSubjects.some(s => s.id === subjectId);
    
    if (!isAssigned) {
      throw new Error('Subject not assigned to this platform teacher');
    }

    // Verify subject is complete before publishing
    const subject = await subjectRepository.getSubjectById(subjectId);
    if (!subject) {
      throw new Error('Subject not found');
    }

    if (subject.status !== 'complete') {
      throw new Error('Subject must be complete before publishing');
    }

    // Publish subject using repository method (sets published_at, published_by, status='published')
    await subjectRepository.publishSubject(subjectId, platformTeacherId);
  } catch (error) {
    console.error('[PlatformTeacherService] Error marking subject published:', error);
    throw error;
  }
}



/**
 * Check if subject is in use by schools
 * Returns list of schools using the subject (status='in_use')
 */
export async function checkSubjectUsage(subjectId: string): Promise<Array<{ schoolId: string; schoolName: string; status: string }>> {
  try {
    const schoolGradeSubjects = await schoolRepository.getSchoolGradeSubjectsByBoardSubjectId(subjectId);
    
    // Filter to only 'in_use' status and get school names
    const inUseSubjects = schoolGradeSubjects.filter(sgs => sgs.status === 'in_use');
    
    // Get school names for the in-use subjects
    const usageInfo = await Promise.all(
      inUseSubjects.map(async (sgs) => {
        // Get school grade to get school ID
        const schoolGrade = await schoolRepository.getSchoolGradeById(sgs.school_grade_id || '');
        if (!schoolGrade) {
          return null;
        }
        
        // Get school name
        const school = await schoolRepository.getSchoolById(schoolGrade.school_id || '');
        return {
          schoolId: schoolGrade.school_id || '',
          schoolName: school?.title || 'Unknown School',
          status: sgs.status || 'in_use'
        };
      })
    );
    
    return usageInfo.filter((info): info is { schoolId: string; schoolName: string; status: 'assigned' | 'in_use' } => info !== null);
  } catch (error) {
    console.error('[PlatformTeacherService] Error checking subject usage:', error);
    throw error;
  }
}

/**
 * Unpublish a subject (Platform Teacher workflow)
 * Two-step process: First unpublish, then enable modify button
 */
export async function unpublishSubject(platformTeacherId: string, subjectId: string): Promise<void> {
  try {
    // Verify the subject is assigned to this platform teacher
    const assignedSubjects = await subjectRepository.getSubjectsByPlatformTeacher(platformTeacherId);
    const isAssigned = assignedSubjects.some(s => s.id === subjectId);
    
    if (!isAssigned) {
      throw new Error('Subject not assigned to this platform teacher');
    }

    // Verify subject is published
    const subject = await subjectRepository.getSubjectById(subjectId);
    if (!subject) {
      throw new Error('Subject not found');
    }

    if (subject.status !== 'published') {
      throw new Error('Subject is not published');
    }

    // Unpublish subject using repository method (sets status='complete', clears published_at/published_by)
    await subjectRepository.unpublishSubject(subjectId);
  } catch (error) {
    console.error('[PlatformTeacherService] Error unpublishing subject:', error);
    throw error;
  }
}

/**
 * Update a board subject (Platform Teacher workflow)
 */
export async function updateBoardSubject(platformTeacherId: string, request: UIBoardSubjectUpdateRequest): Promise<BoardGradeSubjects> {
  try {
    // Verify the subject is assigned to this platform teacher
    const assignedSubjects = await subjectRepository.getSubjectsByPlatformTeacher(platformTeacherId);
    const isAssigned = assignedSubjects.some(s => s.id === request.id);
    
    if (!isAssigned) {
      throw new Error('Subject not assigned to this platform teacher');
    }

    // Update the subject using entity service
    return await updateSubject(request);
  } catch (error) {
    console.error('[PlatformTeacherService] Error updating board subject:', error);
    throw error;
  }
}
