import { StudentExamTopicProgress, ExamTopicStatusType } from '@/lib/types/dataModels';

/**
 * Repository interface for exam topic progress operations
 * Handles all database operations related to student exam topic progress
 */
export interface ExamTopicRepository {
  /**
   * Get exam topic progress for a specific user and exam topic
   */
  getExamTopicProgress(
    userId: string, 
    examTopicId: string
  ): Promise<StudentExamTopicProgress | undefined>;

  /**
   * Get all exam topic progress for a user and exam
   */
  getAllExamTopicProgress(
    userId: string, 
    examId: string
  ): Promise<StudentExamTopicProgress[]>;

  /**
   * Update exam topic progress for a specific user and exam topic
   */
  updateExamTopicProgress(
    userId: string,
    examTopicId: string,
    status: ExamTopicStatusType
  ): Promise<StudentExamTopicProgress>;

  /**
   * Create exam topic progress for a specific user and exam topic if it doesn't exist
   */
  createExamTopicProgress(
    userId: string,
    examTopicId: string,
    status: ExamTopicStatusType
  ): Promise<StudentExamTopicProgress>;

  /**
   * Check if all topics for an exam are revised for a specific user and exam
   */
  areAllExamTopicsRevised(
    userId: string,
    examId: string
  ): Promise<boolean>;
} 