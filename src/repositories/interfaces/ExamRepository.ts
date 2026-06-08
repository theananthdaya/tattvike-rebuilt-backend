import { 
  SchoolGradeExamSchedule, 
  SchoolGradeExams, 
  SchoolGradeExamTopics,
  SchoolGradeExamPractice
} from '@/lib/types/dataModels';

/**
 * Repository interface for exam operations
 * Handles all database operations related to exam schedules, exam details, and exam topics
 */
export interface ExamRepository {
  /**
   * Get exam schedule by ID
   */
  getExamSchedule(examScheduleId: string): Promise<SchoolGradeExamSchedule | undefined>;

  /**
   * Get subject exam details by subject exam ID
   * @param subjectExamId The school_grade_exams.id (subject exam ID)
   * @returns The subject exam details or undefined if not found
   */
  getExamDetails(subjectExamId: string): Promise<SchoolGradeExams | undefined>;

  /**
   * Get all exam practices for a subject exam (e.g. Practice 1, Practice 2).
   * @param schoolGradeExamId The school_grade_exams.id (subject exam ID)
   * @returns Array of school_grade_exam_practice rows ordered by created_at
   */
  getSchoolGradeExamPracticesByExamId(schoolGradeExamId: string): Promise<SchoolGradeExamPractice[]>;

  /**
   * Get a single exam practice by ID (e.g. to resolve school_grade_exam_id from a practice id).
   */
  getSchoolGradeExamPracticeById(practiceId: string): Promise<SchoolGradeExamPractice | undefined>;

  /**
   * Create a school_grade_exam_practice row (one practice slot for a subject exam).
   */
  createSchoolGradeExamPractice(data: {
    school_grade_exam_id: string;
    practice_configuration_id: string;
  }): Promise<SchoolGradeExamPractice>;

  /**
   * Update practice_configuration_id for existing school_grade_exam_practice rows for an exam.
   */
  updateExamPracticesConfiguration(
    schoolGradeExamId: string,
    practiceConfigurationId: string
  ): Promise<void>;

  /**
   * Get all exam topics for a specific subject exam
   * @param subjectExamId The school_grade_exams.id (subject exam ID)
   * @returns Array of exam topics
   */
  getExamTopics(subjectExamId: string): Promise<SchoolGradeExamTopics[]>;

  /**
   * Get exam topic by ID
   */
  getExamTopic(examTopicId: string): Promise<SchoolGradeExamTopics | undefined>;

  /**
   * Get all exams for a school grade exam schedule
   */
  getExamsBySchoolGradeExamSchedule(schoolGradeExamScheduleId: string): Promise<SchoolGradeExams[]>;
  
  /**
   * Get all exam schedules for a school grade
   */
  getExamSchedulesBySchoolGrade(schoolGradeId: string): Promise<SchoolGradeExamSchedule[]>;

  // Teacher-specific methods with explicit teacher ID queries

  /**
   * Get subject exams for a specific subject
   * @param subjectId The school_grade_subject.id
   * @returns Array of subject exams
   */
  getSubjectExamsBySubjectId(subjectId: string): Promise<SchoolGradeExams[]>;

  /**
   * Get exam topics for a specific subject exam
   * @param subjectExamId The school_grade_exam.id
   * @returns Array of exam topics
   */
  getExamTopicsBySubjectExamId(subjectExamId: string): Promise<SchoolGradeExamTopics[]>;

  /**
   * Add exam topic for a teacher with ownership tracking
   * @param teacherId The teacher's user ID
   * @param topicData The exam topic data to insert
   * @returns The created exam topic
   */
  addExamTopicForTeacher(teacherId: string, topicData: Partial<SchoolGradeExamTopics>): Promise<SchoolGradeExamTopics>;

  /**
   * Remove exam topic (with ownership validation)
   * @param teacherId The teacher's user ID
   * @param examTopicId The exam topic ID to remove
   */
  removeExamTopicForTeacher(teacherId: string, examTopicId: string): Promise<void>;

  // Subject Exam CRUD operations (for School Admin)

  /**
   * Create a new subject exam
   * @param examData The subject exam data to insert
   * @returns The created subject exam
   */
  createSubjectExam(examData: Partial<SchoolGradeExams>): Promise<SchoolGradeExams>;

  /**
   * Update a subject exam
   * @param examId The subject exam ID
   * @param examData The subject exam data to update
   * @returns The updated subject exam
   */
  updateSubjectExam(examId: string, examData: Partial<SchoolGradeExams>): Promise<SchoolGradeExams>;

  /**
   * Delete a subject exam
   * @param examId The subject exam ID to delete
   */
  deleteSubjectExam(examId: string): Promise<void>;
} 