import { BoardGradeSubjectTopicQuestions } from '@/lib/types/dataModels';

/**
 * Repository interface for question operations
 * Handles all database operations related to questions
 */
export interface QuestionRepository {
  /**
   * Get all questions for a topic
   */
  getQuestionsByTopicId(topicId: string): Promise<BoardGradeSubjectTopicQuestions[]>;

  /**
   * Get all questions for a subject (across all topics)
   */
  getQuestionsBySubjectId(subjectId: string): Promise<BoardGradeSubjectTopicQuestions[]>;

  /**
   * Get question by ID
   */
  getQuestionById(questionId: string): Promise<BoardGradeSubjectTopicQuestions | null>;

  /**
   * Create a new question
   */
  createQuestion(data: Partial<BoardGradeSubjectTopicQuestions>): Promise<BoardGradeSubjectTopicQuestions>;

  /**
   * Update a question
   */
  updateQuestion(id: string, data: Partial<BoardGradeSubjectTopicQuestions>): Promise<BoardGradeSubjectTopicQuestions>;

  /**
   * Delete a question
   */
  deleteQuestion(id: string): Promise<void>;

  /**
   * Get only base questions for a topic (exclude variations)
   */
  getBaseQuestionsByTopicId(topicId: string): Promise<BoardGradeSubjectTopicQuestions[]>;

  /**
   * Get all variations of a base question
   */
  getQuestionVariations(baseQuestionId: string): Promise<BoardGradeSubjectTopicQuestions[]>;

  /**
   * Get base question for a variation (or return self if it's a base)
   */
  getBaseQuestion(questionId: string): Promise<BoardGradeSubjectTopicQuestions | null>;
}

