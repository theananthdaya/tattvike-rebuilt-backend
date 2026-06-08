import { StudentExamTopicConceptProgress} from '@/lib/types/dataModels';

/**
 * Repository interface for exam concept operations
 * Handles all database operations related to exam topic concepts and their progress
 */
export interface ExamConceptRepository {
  

  /**
   * Get concept progress for a specific concept in an exam subject topic mapped to an exam
   * @param userId The user ID
   * @param topicId The subject topic ID mapped to an exam
   * @param conceptId The concept ID
   * @param examId The exam ID
   * @returns The concept progress or undefined if not found
   */
  getExamTopicConceptProgress(
    userId: string,
    topicId: string,
    conceptId: string,
    examId: string
  ): Promise<StudentExamTopicConceptProgress | undefined>;

  /**
   * Get all concept progress for an exam subject topic mapped to an exam
   * @param userId The user ID
   * @param topicId The subject topic ID mapped to an exam
   * @param examId The exam ID
   * @returns Array of concept progress for the exam topic
   */
  getAllExamTopicConceptProgress(
    userId: string,
    topicId: string,
    examId: string
  ): Promise<StudentExamTopicConceptProgress[]>;

  /**
   * Update concept progress for an exam subject topic mapped to an exam
   * @param userId The user ID
   * @param topicId The subject topic ID mapped to an exam
   * @param conceptId The concept ID
   * @param examId The exam ID
   * @param isReviewed Whether the concept has been reviewed
   * @returns The updated concept progress
   */
  updateExamTopicConceptProgress(
    userId: string,
    topicId: string,
    conceptId: string,
    examId: string,
    isReviewed: boolean
  ): Promise<StudentExamTopicConceptProgress>;
} 