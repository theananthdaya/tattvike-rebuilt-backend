import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { topicRepository } from '@/repositories/implementations/TopicRepositoryImpl';
import { BoardGradeSubjects } from '@/lib/types/dataModels';
import { UIBoardSubjectCreateRequest, UIBoardSubjectUpdateRequest, UIBoardSubjectSummary } from '@/lib/types/uiModels';
import { mapUiBoardSubjectCreateRequestToDbSubject, mapUiBoardSubjectUpdateRequestToDbSubject } from '@/lib/utils/dataMappers';
import { subjectRepository } from '@/repositories/implementations/SubjectRepositoryImpl';
import { conceptRepository } from '@/repositories/implementations/ConceptRepositoryImpl';

/**
 * Service for managing subjects in the platform admin
 * Provides business logic for subject CRUD operations
 */

/**
 * Create a new subject for a board grade (admin)
 */
export async function createSubject(request: UIBoardSubjectCreateRequest): Promise<BoardGradeSubjects> {
  try {
    // Validate request
    if (!request.boardGradeId.trim()) {
      throw new Error('Board grade ID is required');
    }
    
    if (!request.title.trim()) {
      throw new Error('Subject title is required');
    }
    
    if (request.totalLessons !== undefined && request.totalLessons < 1) {
      throw new Error('Total lessons must be at least 1');
    }

    // Verify board grade exists
    const boardGrade = await boardRepository.getBoardGradeById(request.boardGradeId);
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    // Create the subject using data mapper
    const subjectData = mapUiBoardSubjectCreateRequestToDbSubject(request);
    const subject = await boardRepository.createBoardGradeSubject(subjectData);

    return subject;
  } catch (error) {
    console.error('[subjectManagementService] Error creating subject:', error);
    throw error;
  }
}

/**
 * Update a subject (admin)
 */
export async function updateSubject(subjectId: string, request: UIBoardSubjectUpdateRequest): Promise<BoardGradeSubjects> {
  try {
    // Validate request
    if (request.title && !request.title.trim()) {
      throw new Error('Subject title cannot be empty');
    }
    
    if (request.totalLessons !== undefined && request.totalLessons < 1) {
      throw new Error('Total lessons must be at least 1');
    }

    // Update the subject using data mapper
    const subjectData = mapUiBoardSubjectUpdateRequestToDbSubject(request);
    const subject = await boardRepository.updateBoardGradeSubject(subjectId, subjectData);

    return subject;
  } catch (error) {
    console.error('[subjectManagementService] Error updating subject:', error);
    throw error;
  }
}

/**
 * Delete a subject
 */
export async function deleteSubject(subjectId: string): Promise<void> {
  try {
    await boardRepository.deleteBoardGradeSubject(subjectId);
  } catch (error) {
    console.error('[subjectManagementService] Error deleting subject:', error);
    throw error;
  }
}

/**
 * Get all subject summaries for UI display
 */
export async function getAllSubjectSummaries(): Promise<UIBoardSubjectSummary[]> {
  try {
    const boardSubjects = await subjectRepository.getAllSubjects();
    const summaries: UIBoardSubjectSummary[] = [];

    for (const boardSubject of boardSubjects) {
      const summary = await getSubjectSummary(boardSubject.id);
      if (summary) {
        summaries.push(summary);
      }
    }
    return summaries;
  } catch (error) {
    console.error('[subjectManagementService] Error getting all subject summaries:', error);
    throw error;
  }
}

/**
 * Get a single subject summary
 */
export async function getSubjectSummary(subjectId: string): Promise<UIBoardSubjectSummary | null> {
  try {
    const subject = await boardRepository.getBoardGradeSubjectById(subjectId);
    if (!subject) return null;

    // Get board grade to find board and grade info
    const boardGrade = await boardRepository.getBoardGradeById(subject.board_grade_id);
    if (!boardGrade) return null;

    // Get board to find board title
    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) return null;

    // Get topic count for the subject
    const topics = await topicRepository.getTopicsByBoardSubjectId(subjectId);
    const totalTopics = topics.length;

    // Get concept count for the subject by using the topic id's
    let totalConcepts = 0;
    for (const topic of topics) {
      const concepts = await conceptRepository.getTopicConcepts(topic.id);
      totalConcepts += concepts.length;
    }
    


    return {
      id: subject.id,
      title: subject.title,
      description: subject.description,
      imageUrl: subject.image_url,
      boardGradeId: subject.board_grade_id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      totalLessons: subject.total_lessons || 0,
      totalTopics,
      totalConcepts,
      practiceConfigurationId: subject.practice_configuration_id || undefined,
      status: subject.status,
      version: subject.version || undefined,
      publishedYear: subject.published_year || undefined,
      textbookFile: subject.textbook_file || undefined,
      publishedAt: subject.published_at || undefined,
      publishedBy: subject.published_by || undefined,
      createdAt: subject.created_at,
      updatedAt: subject.updated_at
    };
  } catch (error) {
    console.error('[subjectManagementService] Error getting subject summary:', error);
    throw error;
  }
}
