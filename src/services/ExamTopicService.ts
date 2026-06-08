import { examTopicRepository } from '@/repositories/implementations/ExamTopicRepositoryImpl';
import { StudentExamTopicProgress, ExamTopicStatusType } from '@/lib/types/dataModels';

/**
 * Service for managing exam topic progress operations
 * Handles student progress for exam topics
 */

/**
 * Get exam topic progress for a specific user and exam topic
 * @param userId The user ID
 * @param examTopicId The exam topic ID
 * @returns The exam topic progress or undefined if not found
 */
export async function getExamTopicProgress(
  userId: string, 
  examTopicId: string
): Promise<StudentExamTopicProgress | undefined> {
  console.log(`[getExamTopicProgress] Getting progress for user ${userId}, exam topic ${examTopicId}`);
  
  try {
    const progress = await examTopicRepository.getExamTopicProgress(userId, examTopicId);
    return progress;
  } catch (error) {
    console.error('[getExamTopicProgress] Error:', error);
    return undefined;
  }
}

/**
 * Get all exam topic progress for a user and exam
 * @param userId The user ID
 * @param examId The exam ID
 * @returns Array of exam topic progress
 */
export async function getAllExamTopicProgress(
  userId: string, 
  examId: string
): Promise<StudentExamTopicProgress[]> {
  console.log(`[getAllExamTopicProgress] Getting all progress for user ${userId}, exam ${examId}`);
  
  try {
    const progress = await examTopicRepository.getAllExamTopicProgress(userId, examId);
    return progress;
  } catch (error) {
    console.error('[getAllExamTopicProgress] Error:', error);
    return [];
  }
}

/**
 * Update exam topic progress for a specific user and exam topic
 * @param userId The user ID
 * @param examTopicId The exam topic ID
 * @param status The new status
 * @returns The updated exam topic progress
 */
export async function updateExamTopicProgress(
  userId: string,
  examTopicId: string,
  status: ExamTopicStatusType
): Promise<StudentExamTopicProgress> {
  console.log(`[updateExamTopicProgress] Updating progress for user ${userId}, exam topic ${examTopicId} to status: ${status}`);
  
  try {
    const progress = await examTopicRepository.updateExamTopicProgress(userId, examTopicId, status);
    return progress;
  } catch (error) {
    console.error('[updateExamTopicProgress] Error:', error);
    throw error;
  }
}

/**
 * Create exam topic progress for a specific user and exam topic if it doesn't exist
 * @param userId The user ID
 * @param examTopicId The exam topic ID
 * @param status The initial status
 * @returns The created exam topic progress
 */
export async function createExamTopicProgress(
  userId: string,
  examTopicId: string,
  status: ExamTopicStatusType
): Promise<StudentExamTopicProgress> {
  console.log(`[createExamTopicProgress] Creating progress for user ${userId}, exam topic ${examTopicId} with status: ${status}`);
  
  try {
    const progress = await examTopicRepository.createExamTopicProgress(userId, examTopicId, status);
    return progress;
  } catch (error) {
    console.error('[createExamTopicProgress] Error:', error);
    throw error;
  }
}

/**
 * Mark exam topic as revised for a specific user and exam topic
 * @param userId The user ID
 * @param examTopicId The exam topic ID
 * @returns The updated exam topic progress
 */
export async function markExamTopicAsRevised(
  userId: string,
  examTopicId: string
): Promise<StudentExamTopicProgress> {
  console.log(`[markExamTopicAsRevised] Marking exam topic ${examTopicId} as revised for user ${userId}`);
  
  try {
    const progress = await examTopicRepository.updateExamTopicProgress(userId, examTopicId, 'Revised');
    return progress;
  } catch (error) {
    console.error('[markExamTopicAsRevised] Error:', error);
    throw error;
  }
}

/**
 * Check if all topics for an exam are revised for a specific user and exam
 * @param userId The user ID
 * @param examId The exam ID
 * @returns True if all topics are revised, false otherwise
 */
export async function areAllExamTopicsRevised(
  userId: string,
  examId: string
): Promise<boolean> {
  console.log(`[areAllExamTopicsRevised] Checking if all topics for exam ${examId} are revised for user ${userId}`);
  
  try {
    const allRevised = await examTopicRepository.areAllExamTopicsRevised(userId, examId);
    return allRevised;
  } catch (error) {
    console.error('[areAllExamTopicsRevised] Error:', error);
    return false;
  }
} 