import { conceptRepository } from '@/repositories/implementations/ConceptRepositoryImpl';
import { UiConceptProgress, UiConceptWithProgress, UIConcept } from '@/lib/types/uiModels';
import { mapDbTopicConceptProgressToUiConceptProgress, mapDbConceptToUIConcept } from '@/lib/utils/dataMappers';
import { BoardGradeSubjectLessonTopicConcepts } from '@/lib/types/dataModels';



/**
 * Service for managing regular topic concept operations
 */

/**
 * Get concepts for a topic, handling both regular and exam topic IDs
 * @param topicId The topic ID (can be either a regular topic ID or an exam subject topic ID)
 * @returns Array of concepts for the topic
 */
export async function getTopicConcepts(topicId: string): Promise<UIConcept[]> {
  console.log(`[getTopicConcepts] Getting concepts for topic ID: ${topicId}`);
  
  
  try {
    const concepts = await conceptRepository.getTopicConcepts(topicId);
    console.log(`[getTopicConcepts] Found ${concepts.length} concepts for topic ID: ${topicId}`);
    return concepts.map(mapDbConceptToUIConcept);
  } catch (error) {
    console.error(`[getTopicConcepts] Error getting concepts for topic ID: ${topicId}`, error);
    return [];
  }
}

/**
 * Get a concept by ID
 * @param conceptId The concept ID
 * @returns The concept or null if not found
 */
export async function getConceptById(conceptId: string): Promise<UIConcept | null> {
  console.log(`[getConceptById] Getting concept for ID: ${conceptId}`);
  
  try {
    const concept = await conceptRepository.getConceptById(conceptId);
    if (!concept) return null;
    return mapDbConceptToUIConcept(concept);
  } catch (error) {
    console.error(`[getConceptById] Error getting concept for ID: ${conceptId}`, error);
    return null;
  }
}

/**
 * Get concepts with progress for a topic
 * @param userId The user ID
 * @param topicId The topic ID
 * @returns Array of concepts with their progress status
 */
export async function getConceptsWithProgress(
  userId: string, 
  topicId: string
): Promise<UiConceptWithProgress[]> {
  console.log(`[getConceptsWithProgress] Getting concepts with progress for user ${userId}, topic ${topicId}`);
  
  try {
    // Get concepts
    const concepts = await conceptRepository.getTopicConcepts(topicId);
    
    // Get progress for each concept
    const progressPromises = concepts.map(concept => 
      conceptRepository.getConceptProgress(userId, topicId, concept.id)
    );
    const progressResults = await Promise.all(progressPromises);
    
    // Combine concepts with progress - map to UI models first
    const uiConcepts = concepts.map(mapDbConceptToUIConcept);
    const conceptsWithProgress = uiConcepts.map((concept, index) => ({
      id: concept.id,
      title: concept.title,
      orderNumber: concept.order,
      topicId: concept.topicId,
      isReviewed: progressResults[index]?.is_reviewed || false,
      reviewedAt: progressResults[index]?.reviewed_at || null
    }));
    
    console.log('[getConceptsWithProgress] Concepts loaded:', conceptsWithProgress.map(c => ({
      title: c.title,
      isReviewed: c.isReviewed,
      reviewedAt: c.reviewedAt
    })));
    
    return conceptsWithProgress;
  } catch (error) {
    console.error(`[getConceptsWithProgress] Error getting concepts with progress for topic ${topicId}`, error);
    return [];
  }
}

/**
 * Mark a concept as reviewed
 * @param userId The user ID
 * @param topicId The topic ID
 * @param conceptId The concept ID
 */
export async function markConceptAsReviewed(
  userId: string, 
  topicId: string, 
  conceptId: string
): Promise<void> {
  console.log(`[markConceptAsReviewed] 🟢 Marking concept ${conceptId} as reviewed for user ${userId}, topic ${topicId}`);
  console.trace('[markConceptAsReviewed] Call stack:');
  
  try {
    await conceptRepository.updateConceptProgress(userId, topicId, conceptId, true);
  } catch (error) {
    console.error(`[markConceptAsReviewed] Error marking concept ${conceptId} as reviewed`, error);
    throw error;
  }
}

// export async function getTopicConceptProgress(
//     userId: string,
//     topicId: string,
//     conceptId: string
//   ): Promise<UiConceptProgress> {
//     const progress = await conceptRepository.getConceptProgress(
//       userId,
//       topicId,
//       conceptId
//     );
//     return mapDbTopicConceptProgressToUiConceptProgress(progress);
//   }

//   export async function getAllTopicConceptProgress(
//     userId: string,
//     topicId: string
//   ): Promise<UiConceptProgress[]> {
//     const progress = await conceptRepository.getAllConceptProgress(
//       userId,
//       topicId
//     );
//     return progress.map(mapDbTopicConceptProgressToUiConceptProgress);
//   }

//   export async function updateTopicConceptProgress(
//     userId: string,
//     topicId: string,
//     conceptId: string,
//     isReviewed: boolean
//   ): Promise<UiConceptProgress> {
//     const progress = await conceptRepository.updateConceptProgress(
//       userId,
//       topicId,
//       conceptId,
//       isReviewed
//     );
//     return mapDbTopicConceptProgressToUiConceptProgress(progress);
//   }