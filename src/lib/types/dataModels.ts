/**
 * Centralized type definitions that match the documented data model
 * These types should match the structure of the database tables
 */

// User role enum to match Supabase
export type UserRole = "platform_admin" | "platform_teacher" | "school_admin" | "school_teacher" | "student" | "parent";

// Add base entity type for common fields
export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at: string;
}

// User and profile types
export interface Profiles extends BaseEntity {
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
  role: UserRole;
  grade?: number | null;
  school_id?: string | null; // NULL for platform teachers
  username?: string | null;
  created_by?: string | null;
  updated_by?: string | null;

  // Role-specific fields (optional, populated based on role)
  qualifications?: string | null;
  experience_years?: number | null;
  specializations?: string[] | null;
  bio?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  status?: 'active' | 'inactive' | 'suspended' | null;
  /** B2C display-only: school name when student chose "Others" (Google Maps). */
  school_display_name?: string | null;
  /** B2C display-only: school address when student chose "Others" (Google Maps). */
  school_display_address?: string | null;
  /** Browser SpeechSynthesis voice name preference for TTS in conversational UI. */
  voice_name?: string | null;
}

export interface CountryLookup {
  name: string;
  code: string;
  created_at: string;
  updated_at: string;
}

export interface Boards extends BaseEntity {
  title: string;
  description?: string | null;
  country_code: string | null;
}

export interface BoardGrades extends BaseEntity {
  board_id: string | null;
  grade: number;
}

export interface BoardGradeSubjects extends BaseEntity {
  board_grade_id: string | null;
  title: string;
  description?: string | null;
  image_url?: string | null;
  total_lessons?: number | null;
  practice_configuration_id?: string | null; // For Daily practice configuration
  status: 'incomplete' | 'complete' | 'published';
  version?: string | null;
  published_year?: string | null;
  textbook_file?: string | null;
  published_at?: string | null;
  published_by?: string | null;
}

export interface SchoolGradeSubjects extends BaseEntity {
  board_grade_subject_id: string | null;
  school_grade_id: string | null;
  teacher_id: string | null;
  status?: 'assigned' | 'in_use' | null;
  assigned_at?: string | null;
  first_used_at?: string | null;
}

export interface BoardGradeSubjectLessons extends BaseEntity {
  board_grade_subject_id: string | null;
  title: string;
  description?: string | null;
  order_number: number;
  status: 'active' | 'inactive' | 'deleted';
  created_by: string;
  updated_by: string;
}

export interface BoardGradeSubjectLessonTopics extends BaseEntity {
  board_grade_subject_lesson_id: string | null;
  title: string;
  description?: string | null;
  content?: string | null;
  order_number: number;
  status: 'active' | 'inactive' | 'deleted';
  created_by: string;
  updated_by: string;
}

export interface BoardGradeSubjectLessonTopicConcepts extends BaseEntity {
  board_grade_subject_lesson_topic_id: string | null;
  title: string;
  order_number: number;
  status: 'active' | 'inactive' | 'deleted';
  created_by: string;
  updated_by: string;
}

// Platform Teacher Mapping Table
export interface BoardGradeSubjectTeachers extends BaseEntity {
  board_grade_subject_id: string;
  platform_teacher_id: string;
  start_date: string;
  end_date?: string | null;
  status: 'active' | 'inactive' | 'expired';
  created_by: string;
  updated_by: string;
}

export interface BoardGradeSubjectTopicQuestions extends BaseEntity {
  board_grade_subject_lesson_topic_id: string | null;
  text: string;
  type: "text" | "mcq";
  options?: string[] | null;
  correct_option?: number | null;
  correct_answer?: string | null;
  mark_category: number;
  explanation?: string | null;
  image?: string | null;
  question_category?: string | null; // Added: Links to question_categories table
  base_question_id?: string | null; // Reference to base question if this is a variation
}

// Unified Practice Configuration (replaces BoardGradeSubjectTopicPractice)
export interface PracticeConfiguration extends BaseEntity {
  type: 'Daily' | 'Exam';
  no_of_1mark_questions: number;
  no_of_2mark_questions: number;
  no_of_5mark_questions: number;
  no_of_10mark_questions: number;
  no_of_15mark_questions: number;
  total_marks: number;
  total_time: number | null; // Required for Exam type, null for Daily type
  created_by?: string | null;
  updated_by?: string | null;
}



// Question categorization types
export interface QuestionCategory extends BaseEntity {
  value: string;
  description: string;
  color: string;
  icon: string;
}

// Language support types
export interface Languages extends BaseEntity {
  code: string; // ISO 639-1 or 639-2 language code (e.g., 'en', 'hi', 'ta')
  name: string; // Language name in English (e.g., 'English', 'Hindi', 'Tamil')
  native_name: string; // Language name in native script (e.g., 'हिन्दी', 'தமிழ்')
  status: 'active' | 'pending' | 'inactive';
  is_default: boolean;
  ai_support: boolean; // Whether AI translation is supported for this language
  last_updated: string;
}

export interface QuestionCategoryWithStats extends QuestionCategory {
  questionCount: number;
  percentage: number;
}

// Platform admin types
export interface Groups extends BaseEntity {
  title: string;
}

export interface BoardGradeAcademicYear extends BaseEntity {
  board_grade_id: string;
  name: string;
  start_date: string;
  end_date: string;
}

export interface BoardGradeAcademicYearHoliday extends BaseEntity {
  board_grade_academic_year_id: string;
  name: string;
  start_date: string;
  end_date: string;
}

export interface BoardGradeExamSchedule extends BaseEntity {
  board_grade_id: string | null;
  academic_year_id: string | null;
  exam_name: string;
  start_date: string;
  end_date: string;
}

export interface BoardGradeSubjectTeachingSchedule extends BaseEntity {
  board_grade_subject_id: string;
  board_grade_academic_year_id: string;
  board_grade_subject_lesson_topic_id: string;
  scheduled_start_date: string;
  scheduled_end_date: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface SchoolGradeSubjectTeachingSchedule extends BaseEntity {
  school_grade_subject_id: string;
  school_grade_academic_year_id: string;
  board_grade_subject_teaching_schedule_id: string | null;
  board_grade_subject_lesson_topic_id: string;
  scheduled_start_date: string;
  scheduled_end_date: string;
  /** Whether the teacher has marked this topic as taught. */
  is_taught?: boolean;
  /** Date when the topic was taught; defaulted when marking as taught, editable by teacher. */
  taught_date?: string | null;
  created_by: string | null;
  updated_by: string | null;
}

// School structure types
export interface Schools extends BaseEntity {
  group_id: string | null;
  board_id: string | null;
  title: string;
  status?: 'active' | 'inactive' | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  address?: string | null;
  logo_url?: string | null;
  /** B2B2C: one allowed email domain for auto-approve (e.g. school.edu). */
  allowed_email_domain?: string | null;
}

/** B2B2C self-registration: pending request for school admin approval. Kept for audit on reject. */
export interface StudentRegistrationRequest extends BaseEntity {
  user_id: string | null;
  school_id: string;
  requested_grade: number;
  status: 'pending' | 'approved' | 'rejected';
  requested_at: string;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
  email?: string | null;
  first_name?: string | null;
  last_name?: string | null;
}

export interface SchoolGrades extends BaseEntity {
  school_id: string | null;
  board_grade_id: string | null;
  grade: number;
  status?: 'active' | 'inactive' | null;
}

// School Academic Calendar types
export interface SchoolGradeAcademicYear extends BaseEntity {
  school_grade_id: string;
  board_grade_academic_year_id: string | null;
  name: string;
  start_date: string;
  end_date: string;
}

export interface SchoolGradeAcademicYearHoliday extends BaseEntity {
  school_grade_academic_year_id: string;
  board_grade_academic_year_holiday_id: string | null;
  name: string;
  start_date: string;
  end_date: string;
}

// Exam structure types
export interface SchoolGradeExamSchedule extends BaseEntity {
  school_grade_id: string | null;
  school_grade_academic_year_id: string | null;
  board_grade_exam_schedule_id: string | null;
  exam_name: string;
  start_date: string;
  end_date: string;
}

export interface SchoolGradeExams extends BaseEntity {
  school_grade_exam_schedule_id: string | null;
  school_grade_subject_id: string | null;
  date: string;
}

export interface SchoolGradeExamTopics extends BaseEntity {
  school_grade_exam_id: string | null;
  school_grade_subject_id: string | null;
  board_grade_subject_lesson_topic_id: string | null;
  mapped_by_user_id: string | null;
  mapped_by_name: string | null;
}

export interface SchoolGradeExamPractice extends BaseEntity {
  school_grade_exam_id: string | null;
  practice_configuration_id: string | null;
}

// Student progress types
export type TopicStatusType = "Not Started" | "Taught" | "Revision" | "Revised" | "Practice 1" | "Practiced";
export type ExamTopicStatusType = "Not Revised" | "Revised";
export type ExamStatusType = "Not Revised" | "Revision" | "Revised" | "Practice 1" | "Practiced";

export interface StudentTopicProgress extends BaseEntity {
  user_id: string | null;
  board_grade_subject_lesson_topic_id: string | null;
  status: TopicStatusType;
  practice_attempts: number | null;
  last_revised_at?: string | null;
}

export interface StudentTopicConceptProgress extends BaseEntity {
  user_id: string | null;
  board_grade_subject_lesson_topic_id: string | null;
  board_grade_subject_lesson_topic_concept_id: string | null;
  is_reviewed: boolean | null;
  reviewed_at?: string | null;
}

export interface StudentExamTopicProgress extends BaseEntity {
  user_id: string | null;
  school_grade_exam_topic_id: string | null;
  status: ExamTopicStatusType;
}

export interface StudentExamProgress extends BaseEntity {
  user_id: string | null;
  school_grade_exam_id: string | null;
  status: ExamStatusType;
}

export interface StudentExamTopicConceptProgress extends BaseEntity {
  user_id: string | null;
  school_grade_exam_topic_id: string | null;
  board_grade_subject_lesson_topic_concept_id: string | null;
  is_reviewed: boolean | null;
  reviewed_at?: string | null;
}

export interface StudentTopicPractice extends BaseEntity {
  user_id: string | null;
  board_grade_subject_lesson_topic_id: string | null;
  attempt: number;
  no_of_questions: number;
  total_marks: number;
  results: number;
  marks: number;
  /** Score as percentage 0-100. Set when recording attempt. */
  score_percentage?: number | null;
  /** pass | fail based on configured threshold. Set when recording attempt. */
  status?: 'pass' | 'fail' | null;
}

export interface StudentExamPractice extends BaseEntity {
  user_id: string | null;
  school_grade_exam_practice_id: string | null;
  attempt: number;
  no_of_questions: number;
  total_marks: number;
  results: number;
  marks: number;
  total_time?: number; // in minutes (optional in some contexts)
  /** Score as percentage 0-100. Set when recording attempt. */
  score_percentage?: number | null;
  /** pass | fail based on configured threshold. Set when recording attempt. */
  status?: 'pass' | 'fail' | null;
}

export interface StudentTopicRevisionChatMessages extends BaseEntity {
  user_id: string | null;
  topic_id: string | null;
  is_exam_topic: boolean | null;
  sender: "user" | "ai";
  content: string;
  is_highlighted?: boolean | null;
  suggested_questions?: string[] | null;
}

export interface StudentTopicPracticeAnswers extends BaseEntity {
  student_topic_practice_id: string | null;
  board_grade_subject_topic_question_id: string | null;
  text_answer?: string | null;
  option_answer?: number | null;
  is_correct: "Correct" | "Partial" | "Wrong";
  explanation?: string | null;
  suggested_topic_id?: string | null;
  marks: number;
}

export interface StudentExamPracticeAnswers extends BaseEntity {
  student_exam_practice_id: string | null;
  board_grade_subject_topic_question_id: string | null;
  text_answer?: string | null;
  option_answer?: number | null;
  is_correct: "Correct" | "Partial" | "Wrong";
  explanation?: string | null;
  suggested_topic_id?: string | null;
  marks: number;
}

export interface SchoolGradeExamPracticeQuestions extends BaseEntity {
  school_grade_exam_practice_id: string | null;
  board_grade_subject_topic_question_id: string | null;
}

export interface GeneralLog extends BaseEntity {
  function_topic: string;
  message: string;
  created_by?: string | null;
}

// Add relationship types
export interface BoardsWithRelations extends Boards {
  board_grades: BoardGrades[];
}

export interface BoardGradesWithRelations extends BoardGrades {
  board: Boards;
  board_grade_subjects: BoardGradeSubjects[];
  board_grade_exam_schedules: SchoolGradeExamSchedule[];
}

export interface BoardGradeSubjectsWithRelations extends BoardGradeSubjects {
  board_grade: BoardGrades;
  board_grade_subject_lessons: BoardGradeSubjectLessons[];
  practice_configuration: PracticeConfiguration;
}

export interface BoardGradeSubjectLessonsWithRelations extends BoardGradeSubjectLessons {
  board_grade_subject: BoardGradeSubjects;
  board_grade_subject_lesson_topics: BoardGradeSubjectLessonTopics[];
}

export interface BoardGradeSubjectLessonTopicsWithRelations extends BoardGradeSubjectLessonTopics {
  board_grade_subject_lesson: BoardGradeSubjectLessons;
  board_grade_subject_lesson_topic_concepts: BoardGradeSubjectLessonTopicConcepts[];
  board_grade_subject_topic_questions: BoardGradeSubjectTopicQuestions[];
}

export interface SchoolsWithRelations extends Schools {
  school_grades: SchoolGrades[];
}

export interface SchoolGradesWithRelations extends SchoolGrades {
  school: Schools;
  school_grade_subjects: SchoolGradeSubjects[];
  school_grade_exam_schedules: SchoolGradeExamSchedule[];
}

export interface SchoolGradeSubjectsWithRelations extends SchoolGradeSubjects {
  school_grade: SchoolGrades;
  school_grade_exams: SchoolGradeExams[];
}

export interface SchoolGradeExamsWithRelations extends SchoolGradeExams {
  school_grade_subject: SchoolGradeSubjects;
  school_grade_exam_schedule: SchoolGradeExamSchedule;
  school_grade_exam_topics: SchoolGradeExamTopics[];
  school_grade_exam_practices: SchoolGradeExamPractice[];
}

// Platform admin relationship types
export interface GroupsWithRelations extends Groups {
  schools: Schools[];
}

export interface BoardGradesWithBoardAndSubjects extends BoardGrades {
  board: Boards;
  board_grade_subjects: BoardGradeSubjects[];
  board_grade_exam_schedules: BoardGradeExamSchedule[];
}

// Guided AI Chat Data Models
export interface StudentMaturityProfile extends BaseEntity {
  user_id: string;
  grade_level?: string | null;
  vocab_band?: 'basic' | 'intermediate' | 'advanced' | null;
  calibrated_at?: string | null;
}

export interface StudentGeneralChatThread extends BaseEntity {
  user_id: string;
  title?: string | null;
  current_status?: 'active' | 'archived' | null;
  authenticity_score?: number | null; // 0-100 (formerly integrity_score)
}

export interface StudentGeneralChatMessage extends BaseEntity {
  thread_id: string;
  sender: 'user' | 'ai';
  content: string;
  metadata_json?: Record<string, unknown> | null;
}

export interface ParentStudentInvitation extends BaseEntity {
  parent_id: string;
  student_email: string;
  linking_code: string;
  expires_at: string;
  used_at?: string | null;
}

export interface ParentStudentLink extends BaseEntity {
  parent_id: string;
  student_id: string;
  invitation_id?: string | null;
  linked_at?: string | null;
}

export interface ParentStrictModeSettings extends BaseEntity {
  parent_id: string;
  student_id: string;
  strict_mode_enabled: boolean;
  enabled_at?: string | null;
  disabled_at?: string | null;
}

// Student Performance Metrics (for AI-powered recommendations)
export interface StudentPerformanceMetrics extends BaseEntity {
  user_id: string;
  subject_id?: string | null;
  topic_id?: string | null;

  // Practice metrics
  practice_accuracy?: number | null; // numeric(5,2) - Average accuracy %
  practice_attempts?: number | null; // integer - Default 0
  last_practice_score?: number | null; // numeric(5,2)
  last_practice_date?: string | null; // timestamp without time zone

  // Exam metrics
  exam_practice_scores?: number[] | null; // numeric(5,2)[] - Array of scores
  average_exam_score?: number | null; // numeric(5,2)
  exam_readiness_trend?: 'improving' | 'stable' | 'declining' | null;

  // Time metrics
  average_time_per_topic?: number | null; // integer - minutes
  total_time_spent?: number | null; // integer - minutes

  // Mastery
  mastery_level?: 'mastered' | 'proficient' | 'developing' | 'needs-work' | null;
  last_reviewed_at?: string | null; // timestamp without time zone
}

// Student Learning Patterns (for AI-powered recommendations)
export interface StudentLearningPatterns extends BaseEntity {
  user_id: string;

  // Velocity
  learning_velocity?: number | null; // numeric(5,2) - Topics per week
  average_time_per_topic?: number | null; // integer - minutes

  // Preferences
  preferred_study_times?: string[] | null; // time[] - Array of preferred time slots
  subject_preferences?: Record<string, number> | null; // jsonb - {subjectId: enjoymentScore}

  // Consistency
  consistency_score?: number | null; // numeric(5,2) - 0-100
  study_days_per_week?: number | null; // integer - 0-7
  average_session_duration?: number | null; // integer - minutes

  // Adaptation
  difficulty_adaptation_score?: number | null; // numeric(5,2) - 0-10

  calculated_at?: string | null; // timestamp without time zone
}

// Recommendation History (for tracking recommendation interactions)
export interface RecommendationHistory extends BaseEntity {
  user_id: string;
  recommendation_id: string; // varchar(255) - From LearningRecommendation.id
  recommendation_type?: 'revision' | 'practice' | 'exam-prep' | 'catch-up' | 'preparation' | 'spaced-repetition' | null;
  subject_id?: string | null;
  topic_id?: string | null;

  // Display tracking
  shown_at?: string | null; // timestamp without time zone
  clicked_at?: string | null; // timestamp without time zone
  completed_at?: string | null; // timestamp without time zone

  // Outcome tracking
  was_useful?: boolean | null;
  student_feedback?: 'helpful' | 'not-helpful' | 'skip' | null;

  // Context snapshot
  context_snapshot?: Record<string, any> | null; // jsonb - Store context when recommendation was shown

  // Source tracking
  source?: 'ai' | 'rule-based' | null;
}

// Recommendation Daily Cache (for daily caching of recommendations)
// Daily Class Dashboard Aggregation (populated by pg_cron nightly job)

export interface DailyStudentClassMetrics extends BaseEntity {
  aggregation_date: string;
  user_id: string;
  school_id: string | null;
  school_grade_id: string | null;
  board_grade_subject_id: string | null;
  total_topics: number;
  taught_count: number;
  revised_count: number;
  practiced_count: number;
  learning_progress_pct: number;
  needs_attention: boolean;
  needs_attention_reason: string | null;
  exam_at_risk: boolean;
  exam_at_risk_reason: string | null;
  next_exam_id: string | null;
  next_exam_date: string | null;
  exam_practices_completed: number;
  exam_practices_total: number;
  /** Exam-scoped: topics in the next exam; aligns with getExamProgressSummary. */
  exam_topics_total: number;
  exam_topics_revised: number;
}

export interface DailyClassDashboardSummary extends BaseEntity {
  aggregation_date: string;
  school_id: string | null;
  school_grade_id: string | null;
  board_grade_subject_id: string | null;
  total_students: number;
  avg_learning_progress_pct: number;
  needs_attention_count: number;
  exam_at_risk_count: number;
  on_track_count: number;
}

export interface RecommendationDailyCache extends BaseEntity {
  user_id: string;

  // Cached recommendations
  recommendations: Record<string, any>[]; // jsonb - Array of LearningRecommendation objects
  source: 'ai' | 'rule-based';

  // Daily tracking
  generated_date: string; // date - YYYY-MM-DD format
  generated_type: 'auto' | 'manual';

  // Metadata
  ai_confidence?: number | null; // numeric(3,2) - 0.00-1.00 if source is 'ai'
  fallback_reason?: string | null; // text - Reason if rule-based was used

  created_by: string; // uuid - User ID (always the user who owns these recommendations)
}