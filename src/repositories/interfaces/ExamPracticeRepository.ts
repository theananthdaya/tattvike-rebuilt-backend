import { 
  StudentExamPractice, 
  StudentExamPracticeAnswers
} from "@/lib/supabase";

export interface ExamPracticeRepository {
  /**
   * Get or create a school_grade_exam_practice record for an exam
   */
  getOrCreateExamPracticeConfig(
    examId: string,
    totalMarks: number
  ): Promise<{ id: string }>;

  /**
   * Get exam practice attempts for a specific exam and user
   */
  getExamPracticeAttempts(
    userId: string, 
    examPracticeConfigId: string
  ): Promise<StudentExamPractice[]>;

  /**
   * Get exam practice attempts for a user across multiple practice IDs (e.g. all practices for one subject exam).
   * @param userId The user ID
   * @param practiceIds Array of school_grade_exam_practice.id values
   */
  getExamPracticeAttemptsByUserAndPracticeIds(
    userId: string,
    practiceIds: string[]
  ): Promise<StudentExamPractice[]>;

  /**
   * Record an exam practice attempt
   */
  recordExamPractice(
    userId: string,
    examPracticeConfigId: string,
    attempt: number,
    questionCount: number,
    totalMarks: number,
    correctAnswers: number,
    marksObtained: number
  ): Promise<StudentExamPractice>;

  /**
   * Record answers for an exam practice attempt
   */
  recordExamPracticeAnswers(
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
  ): Promise<StudentExamPracticeAnswers[]>;

  /**
   * Get exam practice answers for a specific attempt
   */
  getExamPracticeAnswers(
    practiceId: string
  ): Promise<StudentExamPracticeAnswers[]>;

  /**
   * Get a single exam practice attempt by ID
   */
  getExamPracticeAttemptById(
    practiceId: string
  ): Promise<StudentExamPractice | undefined>;
} 