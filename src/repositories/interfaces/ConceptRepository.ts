import { StudentTopicConceptProgress, BoardGradeSubjectLessonTopicConcepts } from '@/lib/types/dataModels';

/**
 * Repository interface for regular concept operations
 * Handles all database operations related to topic concepts and their progress
 */
export interface ConceptRepository {
  /**
   * Get all concepts for a subject topic
   * @param topicId The subject topic ID
   * @returns Array of concepts for the topic
   */
  getTopicConcepts(
    topicId: string
  ): Promise<BoardGradeSubjectLessonTopicConcepts[]>;

  /**
   * Get concept progress for a specific concept
   * @param userId The user ID
   * @param topicId The topic ID
   * @param conceptId The concept ID
   * @returns The concept progress or undefined if not found
   */
  getConceptProgress(
    userId: string,
    topicId: string,
    conceptId: string
  ): Promise<StudentTopicConceptProgress | undefined>;

  /**
   * Get all concept progress for a topic
   * @param userId The user ID
   * @param topicId The topic ID
   * @returns Array of concept progress for the topic
   */
  getAllConceptProgress(
    userId: string,
    topicId: string
  ): Promise<StudentTopicConceptProgress[]>;

  /**
   * Update concept progress
   * @param userId The user ID
   * @param topicId The topic ID
   * @param conceptId The concept ID
   * @param isReviewed Whether the concept has been reviewed
   * @returns The updated concept progress
   */
  updateConceptProgress(
    userId: string,
    topicId: string,
    conceptId: string,
    isReviewed: boolean
  ): Promise<StudentTopicConceptProgress>;

  // Concept CRUD operations for Platform Teacher
  getConceptById(id: string): Promise<BoardGradeSubjectLessonTopicConcepts | null>;
  createConcept(data: Partial<BoardGradeSubjectLessonTopicConcepts>): Promise<BoardGradeSubjectLessonTopicConcepts>;
  updateConcept(id: string, data: Partial<BoardGradeSubjectLessonTopicConcepts>): Promise<BoardGradeSubjectLessonTopicConcepts>;
  deleteConcept(id: string): Promise<void>;
} 