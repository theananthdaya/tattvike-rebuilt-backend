import { examConceptRepository } from '@/repositories/implementations/ExamConceptRepositoryImpl';
import { conceptRepository } from '@/repositories/implementations/ConceptRepositoryImpl';
import { UiConceptProgress, UiConceptWithProgress } from '@/lib/types/uiModels';
import { mapDbExamTopicConceptProgressToUiConceptProgress } from '@/lib/utils/dataMappers';

/**
 * Service for managing exam topic concept operations
 */

  export async function getExamTopicConceptProgress(
    userId: string,
    topicId: string,
    conceptId: string,
    examId: string
  ): Promise<UiConceptProgress> {
    const progress = await examConceptRepository.getExamTopicConceptProgress(
      userId,
      topicId,
      conceptId,
      examId
    );
    return mapDbExamTopicConceptProgressToUiConceptProgress(progress);
  }

  export async function getAllExamTopicConceptProgress(
    userId: string,
    topicId: string,
    examId: string
  ): Promise<UiConceptProgress[]> {
    const progress = await examConceptRepository.getAllExamTopicConceptProgress(
      userId,
      topicId,
      examId
    );
    return progress.map(mapDbExamTopicConceptProgressToUiConceptProgress);
  }

  export async function getExamTopicConceptsWithProgress(
    userId: string,
    topicId: string,
    examId: string
  ): Promise<UiConceptWithProgress[]> {
    // Get all concepts for the topic
    const concepts = await conceptRepository.getTopicConcepts(topicId);
    
    // Get progress for all concepts
    const progress = await examConceptRepository.getAllExamTopicConceptProgress(
      userId,
      topicId,
      examId
    );

    // Combine concepts with their progress
    return concepts.map(concept => {
      const conceptProgress = progress.find(p => 
        p.board_grade_subject_lesson_topic_concept_id === concept.id
      );
      
      return {
        id: concept.id,
        title: concept.title,
        orderNumber: concept.order_number,
        topicId: concept.board_grade_subject_lesson_topic_id || '',
        isReviewed: conceptProgress?.is_reviewed || false,
        reviewedAt: conceptProgress?.reviewed_at || null,
      };
    });
  }

  /**
   * Mark a concept as reviewed for an exam topic
   * @param userId The user ID
   * @param topicId The topic ID
   * @param conceptId The concept ID
   * @param examId The exam ID
   */
  export async function markExamTopicConceptAsReviewed(
    userId: string, 
    topicId: string, 
    conceptId: string,
    examId: string
  ): Promise<void> {
    console.log(`[markExamTopicConceptAsReviewed] Marking concept ${conceptId} as reviewed for user ${userId}, topic ${topicId}`);
    
    try {
      await examConceptRepository.updateExamTopicConceptProgress(userId, topicId, conceptId, examId, true);
    } catch (error) {
      console.error(`[markExamTopicConceptAsReviewed] Error marking concept ${conceptId} as reviewed`, error);
      throw error;
    }
  }

  export async function updateExamTopicConceptProgress(
    userId: string,
    topicId: string,
    conceptId: string,
    examId: string,
    isReviewed: boolean
  ): Promise<UiConceptProgress> {
    const progress = await examConceptRepository.updateExamTopicConceptProgress(
      userId,
      topicId,
      conceptId,
      examId,
      isReviewed
    );
    return mapDbExamTopicConceptProgressToUiConceptProgress(progress);
  } 