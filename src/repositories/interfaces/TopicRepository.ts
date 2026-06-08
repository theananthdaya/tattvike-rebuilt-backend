import { BoardGradeSubjectLessonTopics, StudentTopicProgress, StudentTopicPractice, StudentTopicPracticeAnswers } from "@/lib/supabase";
import { PracticeConfiguration } from "@/lib/types/dataModels";


export interface TopicRepository {
  getTopics(lessonId: string): Promise<BoardGradeSubjectLessonTopics[]>;
  getTopicById(topicId: string): Promise<BoardGradeSubjectLessonTopics | null>;
  getTopicProgress(userId: string, topicId: string): Promise<StudentTopicProgress | null>;
  updateTopicProgress(userId: string, topicId: string, status: string, practiceAttempts?: number): Promise<StudentTopicProgress>;

  /**
   * Get all topics for a board subject (across all lessons)
   * @param boardSubjectId The board_grade_subject.id
   * @returns Array of topics for the board subject
   */
  getTopicsByBoardSubjectId(boardSubjectId: string): Promise<BoardGradeSubjectLessonTopics[]>;

  /**
   * Records a topic practice attempt in the database
   * @param userId - The ID of the user taking the practice test
   * @param topicId - The ID of the topic being practiced
   * @param attempt - The attempt number for this practice test
   * @param questionCount - Total number of questions in the test
   * @param totalMarks - Total possible marks for the test
   * @param correctAnswers - Number of correct answers
   * @param marksObtained - Total marks obtained
   * @returns The recorded practice attempt
   */
  recordTopicPractice(
    userId: string,
    topicId: string,
    attempt: number,
    questionCount: number,
    totalMarks: number,
    correctAnswers: number,
    marksObtained: number
  ): Promise<StudentTopicPractice>;

  /**
   * Records the answers for a topic practice attempt
   * @param practiceId - The ID of the practice attempt
   * @param answers - Array of answers with their details
   * @returns The recorded practice answers
   */
  recordTopicPracticeAnswers(
    practiceId: string,
    answers: Array<{
      questionId: string;
      textAnswer?: string;
      optionAnswer?: number;
      isCorrect: "Correct" | "Partial" | "Wrong";
      explanation?: string;
      suggestedTopicId?: string;
      marks: number;
    }>
  ): Promise<StudentTopicPracticeAnswers[]>;

  // Topic CRUD operations for Platform Teacher
  createTopic(data: Partial<BoardGradeSubjectLessonTopics>): Promise<BoardGradeSubjectLessonTopics>;
  updateTopic(id: string, data: Partial<BoardGradeSubjectLessonTopics>): Promise<BoardGradeSubjectLessonTopics>;
  deleteTopic(id: string): Promise<void>;

  /**
   * Get practice configuration for a topic
   * Fetches configuration from the topic's subject (Topic → Lesson → Subject → practice_configuration)
   * @param topicId - The ID of the topic
   * @returns The practice configuration or null if not found
   */
  getTopicPracticeConfiguration(topicId: string): Promise<PracticeConfiguration | null>;

}
