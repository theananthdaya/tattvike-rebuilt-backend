/**
 * UI-specific type definitions for components
 * These types are optimized for frontend consumption and follow React/TypeScript best practices
 */

import { BoardGradeSubjects, BoardGradeSubjectLessons, BoardGradeSubjectLessonTopics, BoardGradeSubjectLessonTopicConcepts, TopicStatusType, ExamTopicStatusType, Boards, BoardGrades, CountryLookup } from './dataModels';

// UI Models
/**
 * Base UI Profile model containing all fields from Profiles table
 * All role-specific UI models should extend this
 * Includes display fields for foreign keys (e.g., schoolName for school_id)
 */
export interface UiProfile {
  // BaseEntity fields
  id: string;
  created_at: string;
  updated_at: string;

  // Common profile fields
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
  role: 'platform_admin' | 'platform_teacher' | 'school_admin' | 'school_teacher' | 'student' | 'parent';
  grade?: number | null;
  school_id?: string | null; // NULL for platform teachers
  schoolName?: string | null; // Display field for school_id foreign key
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
  school_display_name?: string | null;
  school_display_address?: string | null;
  /** Browser SpeechSynthesis voice name preference for TTS in conversational UI. */
  voice_name?: string | null;
}

// CRUD Request Models for Profiles
/**
 * Base create request for all profile types
 * Extend this only if role-specific fields are needed
 */
export interface UiProfileCreateRequest {
  first_name: string;
  last_name: string;
  contact_email: string; // Required for auth user creation and used as username
  role: 'platform_admin' | 'platform_teacher' | 'school_admin' | 'school_teacher' | 'student' | 'parent';
  school_id?: string | null; // Required for school_admin, school_teacher, student; null for platform teachers
  contact_phone?: string;
  grade?: number | null; // Required for student; null for teachers
  qualifications?: string; // For teachers
  experience_years?: number; // For teachers
  specializations?: string[]; // For teachers
  bio?: string; // For teachers
}

/**
 * Base update request for all profile types
 * Extend this only if role-specific fields are needed
 */
export interface UiProfileUpdateRequest {
  id: string;
  first_name?: string;
  last_name?: string;
  contact_email?: string; // Used as username for login
  contact_phone?: string;
  grade?: number; // For students
  qualifications?: string; // For teachers
  experience_years?: number; // For teachers
  specializations?: string[]; // For teachers
  bio?: string; // For teachers
  status?: 'active' | 'inactive' | 'suspended';
  voice_name?: string | null; // TTS voice preference
}

/** Payload for complete-student-registration Edge Function (after email confirm). */
export interface UICompleteStudentRegistrationRequest {
  signupType: 'b2c' | 'b2b2c';
  first_name: string;
  last_name: string;
  grade: number;
  /** B2C: board to resolve Tattvik school. */
  board_id?: string;
  /** B2C: optional display-only school name (Others). */
  school_display_name?: string;
  /** B2C: optional display-only school address (Others). */
  school_display_address?: string;
  /** B2B2C: selected school from dropdown. */
  school_id?: string;
}

/** Result from complete-student-registration Edge Function. */
export interface UICompleteStudentRegistrationResult {
  success: boolean;
  profile?: UiProfile;
  message: string;
  /** True when B2B2C personal email: pending school admin approval. */
  pendingApproval?: boolean;
}

/** Payload for complete-parent-registration Edge Function (after email confirm). */
export interface UICompleteParentRegistrationRequest {
  first_name: string;
  last_name: string;
}

/** Result from complete-parent-registration Edge Function. */
export interface UICompleteParentRegistrationResult {
  success: boolean;
  profile?: UiProfile;
  message: string;
}

/** Board option for registration form (from get-registration-options). */
export interface UIRegistrationBoard {
  id: string;
  title: string;
}

/** School option for registration form (from get-registration-options). */
export interface UIRegistrationSchool {
  id: string;
  title: string;
  board_id: string | null;
}

/** Options for student registration form (boards, schools, grades). Service → UI. */
export interface UIRegistrationOptions {
  boards: UIRegistrationBoard[];
  schools: UIRegistrationSchool[];
  schoolsWithGrades: Record<string, number[]>;
  tattvikSchoolsByBoard: Record<string, { schoolId: string; title: string; grades: number[] }>;
}

/** Pending student registration request (school admin queue). */
export interface UIStudentRegistrationRequest {
  id: string;
  user_id: string | null;
  school_id: string;
  schoolName?: string;
  requested_grade: number;
  status: 'pending' | 'approved' | 'rejected';
  requested_at: string;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
  email?: string | null;
  first_name?: string | null;
  last_name?: string | null;
}

// School User UI Models (for School Admin)
/**
 * School subject UI model (for school teachers)
 */
export interface UISchoolSubject {
  id: string; // school_grade_subject_id
  schoolGradeSubjectId: string; // Same as id, kept for clarity
  schoolGradeId: string;
  grade: number;
  subjectName: string;
  boardGradeSubjectId: string;
}

/**
 * School Teacher UI model - extends UiProfile with teacher-specific fields
 * Use this when you need to display teacher-specific information like assignedSubjects
 */
export interface UISchoolTeacherSummary extends UiProfile {
  // Teacher-specific additional fields
  assignedSubjects: number; // Count of assigned subjects
  assignedSchoolSubjects?: UISchoolSubject[]; // Optional - populated for detail views
}

export interface UiConceptProgress {
  id: string;
  userId: string;
  topicId: string;
  conceptId: string;
  isReviewed: boolean;
  reviewedAt: string | null;
}

// NEW: UI model for concepts
export interface UiConcept {
  id: string;
  title: string;
  orderNumber: number;
  topicId: string;
}

// NEW: UI model for concepts with progress
export interface UiConceptWithProgress extends UiConcept {
  isReviewed: boolean;
  reviewedAt: string | null;
}

export interface UiChatMessage {
  id?: string;
  sender: "user" | "ai";
  content: string;
  timestamp: Date;
  isHighlighted?: boolean;
  suggestedQuestions?: string[];
  messageType?: 'response' | 'buttons' | 'followup' | 'concept_section' | 'transition' | 'mastery_feedback' | 'mastery_buttons';
  section?: string;
  buttons?: Array<{ text: string; action: string }>;
}

// NEW: UI model for revision chat state
export interface UiRevisionChat {
  concepts: UiConceptWithProgress[];
  messages: UiChatMessage[];
  progress: number;
  isLoading: boolean;
}

export interface TopicWithProgress {
  id: string;
  title: string;
  description: string;
  content: string;
  order_number: number;
  status: TopicStatusType;
  practiceAttempts: number;
  lessonOrderNumber?: number;  // For chapter number like "Chapter 5"
  // Add any other UI-specific fields as needed
}

// NEW: Extend existing TopicWithProgress for exam context
export interface ExamTopicWithProgress extends Omit<TopicWithProgress, 'status' | 'practiceAttempts'> {
  // Exam-specific properties
  examTopicId: string; // school_grade_exam_topics.id
  examId: string; // school_grade_exams.id
  examScheduleId: string; // school_grade_exam_schedule.id

  // Exam-specific status (no practice, only revision)
  status: ExamTopicStatusType; // "Not Revised" | "Revised"

  // Remove practiceAttempts since assessment is at subject exam level
}

// NEW: UI model for exam topics page data
export interface UiExamTopicsPageData {
  subjectName: string;
  examScheduleName: string;
  examDate: string;
  progress: {
    revised: number;
    total: number;
    percentage: number;
  };
  topics: ExamTopicWithProgress[];
}

// NEW: UI models for lessons page data
export interface LessonWithProgress {
  id: string;
  title: string;
  description: string;
  orderNumber: number;
  taughtTopics: number;
  totalTopics: number;
  revisedTopics: number;
  practicedTopics: number;
  dueForRevision: boolean;
  overallPercentage: number;
  topics: TopicWithProgress[]; // Reuse existing TopicWithProgress
}

export interface UiLessonsPageData {
  subjectName: string;
  subjectDescription: string;
  grade: string;
  board: string;
  overallProgress: {
    lessonsCompleted: number;
    totalLessons: number;
    percentage: number;
  };
  lessons: LessonWithProgress[];
}

// NEW: UI models for exam assessments
export interface UiExamSubject {
  // IDs for different purposes
  schoolGradeSubjectId: string; // For navigation to subject view
  schoolGradeExamId: string; // For exam details and progress tracking
  boardGradeSubjectId: string; // For getting subject name and details from master data

  // Display data
  name: string; // "Mathematics (May 12, 2025)"
  examDate: string; // "May 12, 2025"

  // Progress data
  topicsRevised: { current: number; total: number };
  practiced: { current: number; total: number; passed?: number };
  status?: "overdue" | "completed" | "in-progress" | "not-started";
}

export interface UiExamAssessment {
  id: string;
  title: string; // "Term 1 Exam"
  dateRange: string; // "May 10 - May 25, 2025"
  /** ISO date strings for calendar/schedule use */
  startDate?: string;
  endDate?: string;
  subjects: UiExamSubject[];
  status: "upcoming" | "future" | "completed";
}

// NEW: UI models for exam practice
export interface UiExamPracticeAttempt {
  id: string;
  attempt: number;
  questionCount: number;
  totalMarks: number;
  correctAnswers: number;
  marksObtained: number;
  scorePercentage: number;
  completedAt: string;
  isPassed: boolean;
}

// Subject Exam UI Models (for School Admin)
export interface UISubjectExam {
  id: string;
  schoolGradeExamScheduleId: string;
  schoolGradeSubjectId: string;
  date: string;
  createdAt: string;
  updatedAt: string;
  // Display fields
  examScheduleName?: string;
  subjectName?: string;
  grade?: number;
}

export interface UISubjectExamCreateRequest {
  schoolGradeExamScheduleId: string;
  schoolGradeSubjectId: string;
  date: string;
}

export interface UISubjectExamUpdateRequest {
  id: string;
  date?: string;
}

export interface UiExamPracticeQuestion {
  id: string;
  text: string;
  image?: string;
  type: 'mcq' | 'text';
  options?: string[];
  correctOption?: number;
  correctAnswer?: string;
  explanation?: string;
  markCategory: number;
  topicId: string;
  topicName: string;
  questionCategory?: UiQuestionCategory; // Added: Question categorization
  baseQuestionId?: string | null; // Reference to base question if this is a variation
}

// Question category UI model
export interface UiQuestionCategory {
  value: string;
  description: string;
  color: string;
  icon: string;
}

// Practice Configuration UI model
export interface UIPracticeConfiguration {
  id: string;
  type: 'Daily' | 'Exam';
  noOf1MarkQuestions: number;
  noOf2MarkQuestions: number;
  noOf5MarkQuestions: number;
  noOf10MarkQuestions: number;
  noOf15MarkQuestions: number;
  totalMarks: number;
  totalTime: number | null; // Required for Exam type, null for Daily type
  createdAt: string;
  updatedAt: string;
}

// Practice Configuration Management UI Models

export interface UIPracticeConfigurationCreateRequest {
  type: 'Daily' | 'Exam';
  noOf1MarkQuestions: number;
  noOf2MarkQuestions: number;
  noOf5MarkQuestions: number;
  noOf10MarkQuestions: number;
  noOf15MarkQuestions: number;
  totalMarks: number;
  totalTime?: number | null; // Required for Exam type, null for Daily type
}

export interface UIPracticeConfigurationUpdateRequest {
  id: string;
  noOf1MarkQuestions?: number;
  noOf2MarkQuestions?: number;
  noOf5MarkQuestions?: number;
  noOf10MarkQuestions?: number;
  noOf15MarkQuestions?: number;
  totalMarks?: number;
  totalTime?: number | null; // Required for Exam type, null for Daily type
}

export interface UIPracticeConfigurationOverview {
  configuration: UIPracticeConfiguration;
  usage: {
    totalSubjects: number;
    subjects: Array<{
      id: string;
      title: string;
      boardGrade: string;
    }>;
  };
  createdAt: string;
  updatedAt: string;
}

/**
 * Practice Configuration Mapping Request
 * For Daily type: Only subjectIds are used (topics inherit from subject automatically)
 * For Exam type: Not used in this service (handled separately for school_grade_exam)
 */
export interface UIPracticeConfigurationMapping {
  configurationId: string;
  subjectIds: string[]; // Only for Daily type - subjects to assign configuration to
}

/**
 * Practice Configuration Usage Display
 * Read-only interface for displaying which subjects/lessons/topics use a configuration
 * For Daily type: Shows subjects and their lessons/topics (topics inherit from subject)
 * For Exam type: Not used in this service (handled separately)
 */
export interface UILessonTopicMapping {
  configurationId: string;
  configurationName?: string;
  subjects: Array<{
    id: string;
    title: string;
    boardTitle?: string; // Board display name
    grade?: number; // Grade number
    lessons: Array<{
      id: string;
      title: string;
      topics: Array<{
        id: string;
        title: string;
      }>;
    }>;
  }>;
}

// Question with category details
export interface UiQuestionWithCategory {
  id: string;
  text: string;
  image?: string;
  type: 'mcq' | 'text';
  options?: string[];
  correctOption?: number;
  correctAnswer?: string;
  explanation?: string;
  markCategory: number;
  topicId: string;
  topicName: string;
  category: UiQuestionCategory;
  baseQuestionId?: string | null; // Reference to base question if this is a variation
}

export interface UiExamPracticeAnswer {
  questionId: string;
  textAnswer?: string;
  optionAnswer?: number;
  isCorrect: "Correct" | "Partial" | "Wrong";
  explanation?: string;
  suggestedTopicId?: string;
  marks: number;
}

export interface UiExamPracticeResult {
  attempt: UiExamPracticeAttempt;
  questions: UiExamPracticeQuestion[];
  answers: UiExamPracticeAnswer[];
  topicPerformance: Record<string, {
    topicName: string;
    totalMarks: number;
    obtainedMarks: number;
    percentage: number;
  }>;
  weakTopics: string[];
  strongTopics: string[];
}

// Type guards
export function isUiProfile(obj: unknown): obj is UiProfile {
  return obj !== null && typeof obj === 'object' && 'firstName' in obj;
}

export function isUiConceptProgress(obj: unknown): obj is UiConceptProgress {
  return obj !== null && typeof obj === 'object' && 'conceptId' in obj;
}

export function isUiChatMessage(obj: unknown): obj is UiChatMessage {
  return obj !== null && typeof obj === 'object' && 'sender' in obj && 'content' in obj;
}

// NEW: Type guard for UiConcept
export function isUiConcept(obj: unknown): obj is UiConcept {
  return obj !== null && typeof obj === 'object' && 'id' in obj && 'title' in obj && 'orderNumber' in obj;
}

// NEW: Type guard for UiConceptWithProgress
export function isUiConceptWithProgress(obj: unknown): obj is UiConceptWithProgress {
  return obj !== null && typeof obj === 'object' && 'id' in obj && 'title' in obj && 'isReviewed' in obj;
}

// NEW: Type guards for exam assessment models
export function isUiExamSubject(obj: unknown): obj is UiExamSubject {
  return obj !== null &&
    typeof obj === 'object' &&
    'schoolGradeSubjectId' in obj &&
    'schoolGradeExamId' in obj &&
    'boardGradeSubjectId' in obj &&
    'name' in obj &&
    'examDate' in obj &&
    'topicsRevised' in obj &&
    'practiced' in obj;
}

export function isUiExamAssessment(obj: unknown): obj is UiExamAssessment {
  return obj !== null &&
    typeof obj === 'object' &&
    'id' in obj &&
    'title' in obj &&
    'dateRange' in obj &&
    'subjects' in obj &&
    'status' in obj;
}

// NEW: Type guards for exam topic models
export function isExamTopicWithProgress(obj: unknown): obj is ExamTopicWithProgress {
  return obj !== null &&
    typeof obj === 'object' &&
    'id' in obj &&
    'title' in obj &&
    'description' in obj &&
    'content' in obj &&
    'order_number' in obj &&
    'examTopicId' in obj &&
    'examId' in obj &&
    'examScheduleId' in obj &&
    'status' in obj;
}

export function isUiExamTopicsPageData(obj: unknown): obj is UiExamTopicsPageData {
  return obj !== null &&
    typeof obj === 'object' &&
    'subjectName' in obj &&
    'examScheduleName' in obj &&
    'examDate' in obj &&
    'progress' in obj &&
    'topics' in obj;
}

// NEW: Type guards for exam practice models
export function isUiExamPracticeAttempt(obj: unknown): obj is UiExamPracticeAttempt {
  return obj !== null &&
    typeof obj === 'object' &&
    'id' in obj &&
    'attempt' in obj &&
    'questionCount' in obj &&
    'totalMarks' in obj &&
    'correctAnswers' in obj &&
    'marksObtained' in obj &&
    'scorePercentage' in obj &&
    'completedAt' in obj &&
    'isPassed' in obj;
}

export function isUiExamPracticeQuestion(obj: unknown): obj is UiExamPracticeQuestion {
  return obj !== null &&
    typeof obj === 'object' &&
    'id' in obj &&
    'text' in obj &&
    'type' in obj &&
    'markCategory' in obj &&
    'topicId' in obj &&
    'topicName' in obj;
}

export function isUiExamPracticeAnswer(obj: unknown): obj is UiExamPracticeAnswer {
  return obj !== null &&
    typeof obj === 'object' &&
    'questionId' in obj &&
    'isCorrect' in obj &&
    'marks' in obj;
}

export function isUiExamPracticeResult(obj: unknown): obj is UiExamPracticeResult {
  return obj !== null &&
    typeof obj === 'object' &&
    'attempt' in obj &&
    'questions' in obj &&
    'answers' in obj &&
    'topicPerformance' in obj &&
    'weakTopics' in obj &&
    'strongTopics' in obj;
}

// Teacher-specific UI models for exam topic management

export interface TeacherSubjectWithExams {
  id: string;
  title: string;
  description: string;
  boardSubjectId: string;
  grade: number;
  exams: TeacherSubjectExam[];
}

export interface TeacherSubjectExam {
  id: string;
  examName: string;
  examDate: string;
  examScheduleId: string;
  topics: TeacherExamTopic[];
}

export interface TeacherExamTopic {
  id: string;
  topicTitle: string;
  topicDescription: string;
  mappedByUserId: string;
  mappedByName: string;
  isOwnedByCurrentTeacher: boolean;
  boardTopicId: string;
}

export interface AvailableTopicForMapping {
  id: string;
  title: string;
  description: string;
  lessonTitle: string;
  orderNumber: number;
}

// Type guards for teacher models
export function isTeacherSubjectWithExams(obj: unknown): obj is TeacherSubjectWithExams {
  return obj !== null &&
    typeof obj === 'object' &&
    'id' in obj &&
    'title' in obj &&
    'description' in obj &&
    'boardSubjectId' in obj &&
    'grade' in obj &&
    'exams' in obj;
}

export function isTeacherSubjectExam(obj: unknown): obj is TeacherSubjectExam {
  return obj !== null &&
    typeof obj === 'object' &&
    'id' in obj &&
    'examName' in obj &&
    'examDate' in obj &&
    'examScheduleId' in obj &&
    'topics' in obj;
}

export function isTeacherExamTopic(obj: unknown): obj is TeacherExamTopic {
  return obj !== null &&
    typeof obj === 'object' &&
    'id' in obj &&
    'topicTitle' in obj &&
    'topicDescription' in obj &&
    'mappedByUserId' in obj &&
    'mappedByName' in obj &&
    'isOwnedByCurrentTeacher' in obj &&
    'boardTopicId' in obj;
}

export function isAvailableTopicForMapping(obj: unknown): obj is AvailableTopicForMapping {
  return obj !== null &&
    typeof obj === 'object' &&
    'id' in obj &&
    'title' in obj &&
    'description' in obj &&
    'lessonTitle' in obj &&
    'orderNumber' in obj;
}

// Platform Admin UI Models
export interface BoardsWithGradesAndSubjects extends Boards {
  board_grades: (BoardGrades & {
    board_grade_subjects: BoardGradeSubjects[];
  })[];
  country: CountryLookup;
}

export interface UISchoolSummary {
  id: string;
  title: string;
  groupId: string; // ID for foreign key
  groupName: string; // Display text for UI
  boardId: string; // ID for foreign key
  boardName: string; // Display text for UI
  gradeCount: number;
  subjectCount: number;
  studentCount: number;
  teacherCount: number;
  status: 'active' | 'inactive'; // School status
  onboardedDate: string;
  // Form fields for editing
  grades: number[]; // Array of grade numbers
  gradeBoardGradeMap: { [grade: number]: string }; // Map of grade number to board_grade_id
  gradeStatusMap: { [grade: number]: 'active' | 'inactive' }; // Map of grade number to status
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  logoUrl?: string;
}

export interface UISchoolCreateRequest {
  groupId: string;
  groupName: string; // Display text for UI
  boardId: string;
  boardName: string; // Display text for UI
  title: string;
  status?: 'active' | 'inactive'; // School status, default: 'active'
  grades: number[];
  gradeBoardGradeMap: { [grade: number]: string }; // Map of grade number to board_grade_id
  gradeStatusMap: { [grade: number]: 'active' | 'inactive' }; // Map of grade number to status
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  logoUrl?: string;
}

export interface UISchoolUpdateRequest {
  groupId?: string;
  groupName?: string; // Display text for UI
  boardId?: string;
  boardName?: string; // Display text for UI
  title?: string;
  status?: 'active' | 'inactive'; // School status
  grades?: number[];
  gradeBoardGradeMap?: { [grade: number]: string }; // Map of grade number to board_grade_id
  gradeStatusMap?: { [grade: number]: 'active' | 'inactive' }; // Map of grade number to status
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  logoUrl?: string;
}

export interface UILanguageCreateRequest {
  code: string;
  name: string;
  nativeName: string;
  status: 'active' | 'pending' | 'inactive';
  isDefault: boolean;
  aiSupport: boolean;
}

export interface UILanguageUpdateRequest {
  code?: string;
  name?: string;
  nativeName?: string;
  status?: 'active' | 'pending' | 'inactive';
  isDefault?: boolean;
  aiSupport?: boolean;
}

export interface UILanguageSummary {
  id: string;
  code: string;
  name: string;
  nativeName: string;
  status: 'active' | 'pending' | 'inactive';
  isDefault: boolean;
  aiSupport: boolean;
  lastUpdated: string;
}

// Board UI Models
export interface UIBoardCreateRequest {
  title: string;
  description?: string;
  countryCode: string;
  grades: number[];
}

export interface UIBoardUpdateRequest {
  title?: string;
  description?: string;
  countryCode?: string;
  grades?: number[];
}

export interface UIBoardSummary {
  id: string;
  title: string;
  description?: string;
  country: string;
  gradeCount: number;
  subjectCount: number;
  schoolCount: number;
}


// Group UI Models
export interface UIGroupCreateRequest {
  title: string;
}

export interface UIGroupUpdateRequest {
  title?: string;
}

export interface UIGroupSummary {
  id: string;
  title: string;
  schoolCount: number;
  totalStudents: number;
  totalTeachers: number;
  createdAt: string;
}

// Academic Calendar UI Models
export interface UIAcademicCalendarSchedule {
  id: string;
  boardGradeId: string;
  academicYearId?: string | null;
  boardId: string;
  boardTitle: string;
  grade: number;
  examName: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  source?: 'school' | 'board'; // Indicates if this is from school override or board template
}

export interface UIAcademicCalendarCreateRequest {
  boardGradeId: string;
  academicYearId?: string;
  examName: string;
  startDate: string;
  endDate: string;
}

export interface UIAcademicCalendarUpdateRequest {
  id: string;
  examName?: string;
  startDate?: string;
  endDate?: string;
}

// Academic Year UI Models
export interface UIAcademicYear {
  id: string;
  boardGradeId: string;
  boardId: string;
  boardTitle: string;
  grade: number;
  name: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  source?: 'school' | 'board'; // Indicates if this is from school override or board template
}

export interface UIAcademicYearCreateRequest {
  boardGradeId: string;
  name: string;
  startDate: string;
  endDate: string;
}

export interface UIAcademicYearUpdateRequest {
  id: string;
  name?: string;
  startDate?: string;
  endDate?: string;
}

// Holiday UI Models
export interface UIHoliday {
  id: string;
  academicYearId: string;
  name: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  source?: 'school' | 'board'; // Indicates if this is from school override or board template
}

export interface UIHolidayCreateRequest {
  academicYearId: string;
  name: string;
  startDate: string;
  endDate: string;
}

export interface UIHolidayUpdateRequest {
  id: string;
  name?: string;
  startDate?: string;
  endDate?: string;
}

// Teaching Schedule UI Models
export interface UITeachingScheduleTopic {
  topicId: string;
  topicTitle: string;
  scheduledStartDate: string;
  scheduledEndDate: string;
  durationDays: number;
  /** Whether the teacher has marked this topic as taught (school schedule only). */
  isTaught?: boolean;
  /** Date when the topic was taught; editable by teacher (school schedule only). */
  taughtDate?: string | null;
}

export interface UITeachingScheduleValidation {
  isValid: boolean;
  warnings: string[];
  errors: string[];
}

export interface UITeachingScheduleMetadata {
  totalTopics: number;
  scheduledTopics: number;
  totalTeachingDays: number;
  usedTeachingDays: number;
  coveragePercentage: number;
  averageTopicsPerDay: number;
}

export interface UITeachingSchedule {
  schedule: UITeachingScheduleTopic[];
  validation: UITeachingScheduleValidation;
  metadata: UITeachingScheduleMetadata;
  source?: 'school' | 'board'; // Indicates if this is from school override or board template
}

export interface UITeachingScheduleGenerateRequest {
  boardGradeSubjectId: string;
  academicYearId: string;
  examBufferDays?: number;
}

export interface UITeachingScheduleSaveRequest {
  boardGradeSubjectId: string;
  academicYearId: string;
  schedule: UITeachingScheduleTopic[];
  createdBy: string;
}

export interface UITeachingScheduleUpdateRequest {
  topicId: string;
  subjectId: string;
  academicYearId: string;
  scheduledStartDate: string;
  scheduledEndDate: string;
  updatedBy: string;
}

export interface UISchoolTeachingScheduleSaveRequest {
  schoolGradeSubjectId: string;
  academicYearId: string;
  schedule: UITeachingScheduleTopic[];
  createdBy: string;
}

export interface UISchoolTeachingScheduleUpdateRequest {
  topicId: string;
  schoolSubjectId: string;
  academicYearId: string;
  scheduledStartDate: string;
  scheduledEndDate: string;
  updatedBy: string;
  /** When true, mark topic as taught; when false, mark as planned. */
  isTaught?: boolean;
  /** Date when the topic was taught; defaulted to today when marking as taught. */
  taughtDate?: string | null;
}

/** One topic in the past-planned list (for "Have you taught these?" modal). */
export interface UIPastPlannedTopicItem {
  topicId: string;
  topicTitle: string;
  scheduledStartDate: string;
  scheduledEndDate: string;
  schoolSubjectId: string;
  academicYearId: string;
}

/** Past-planned topics grouped by subject (for school teacher login prompt). */
export interface UIPastPlannedTopicGroup {
  subjectId: string;
  subjectName: string;
  topics: UIPastPlannedTopicItem[];
}

// Platform Teacher UI Models

// Dashboard Models (View Only)
export interface UIPlatformTeacherDashboard {
  totalSubjects: number;
  totalQuestions: number;
  publishedSubjects: number;
}

// Pure UI Models for Board Subject Management (View Only)
// These models contain only UI-friendly fields, no data model references

/**
 * Base UI model for board subject
 * Contains all entity fields plus display values for foreign keys
 */
export interface UIBoardSubject {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  boardGradeId: string;
  boardTitle?: string; // Display value for board (populated when fetched)
  grade?: number; // Display value for grade (populated when fetched)
  totalLessons?: number;
  practiceConfigurationId?: string;
  status: 'incomplete' | 'complete' | 'published';
  version?: string;
  publishedYear?: string;
  textbookFile?: string;
  publishedAt?: string;
  publishedBy?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Summary view with aggregated counts
 * Extends base UIBoardSubject with computed aggregation fields
 */
export interface UIBoardSubjectSummary extends UIBoardSubject {
  totalTopics?: number; // Aggregated count
  totalConcepts?: number; // Aggregated count
}

export interface UILesson {
  id: string;
  subjectId: string;
  title: string;
  description?: string;
  order: number;
  status: 'active' | 'inactive' | 'deleted';
  createdAt: string;
  updatedAt: string;
}

export interface UITopic {
  id: string;
  lessonId: string;
  title: string;
  description?: string;
  content?: string;
  order: number;
  status: 'active' | 'inactive' | 'deleted';
  createdAt: string;
  updatedAt: string;
}

export interface UIConcept {
  id: string;
  topicId: string;
  title: string;
  order: number;
  status: 'active' | 'inactive' | 'deleted';
  createdAt: string;
  updatedAt: string;
}

// Board Subject Management Models (View Only)
/**
 * Overview view with nested hierarchy
 * Extends summary with lessons/topics/concepts structure
 */
export interface UIBoardSubjectOverview extends UIBoardSubjectSummary {
  lessons: UILessonContent[];
}

export interface UILessonContent {
  lesson: UILesson;
  topics: UITopicContent[];
  totalTopics: number;
  status: 'active' | 'inactive' | 'deleted';
  order: number;
}

export interface UITopicContent {
  topic: UITopic;
  concepts: UIConcept[];
  totalConcepts: number;
  status: 'active' | 'inactive' | 'deleted';
  order: number;
}

// Create/Update Request Models (Following existing pattern)
export interface UIBoardSubjectCreateRequest {
  title: string;
  description?: string;
  boardGradeId: string;
  imageUrl?: string;
  totalLessons?: number;
  order: number;
  version?: string;
  publishedYear?: string;
  textbookFile?: string;
}

export interface UIBoardSubjectUpdateRequest {
  id: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  totalLessons?: number;
  order?: number;
  version?: string;
  publishedYear?: string;
  textbookFile?: string;
}

export interface UILessonCreateRequest {
  subjectId: string;
  title: string;
  description?: string;
  order: number;
}

export interface UILessonUpdateRequest {
  id: string;
  title?: string;
  description?: string;
  order?: number;
  status?: 'active' | 'inactive' | 'deleted';
}

export interface UITopicCreateRequest {
  lessonId: string;
  title: string;
  description?: string;
  order: number;
}

export interface UITopicUpdateRequest {
  id: string;
  title?: string;
  description?: string;
  order?: number;
  status?: 'active' | 'inactive' | 'deleted';
}

export interface UIConceptCreateRequest {
  topicId: string;
  title: string;
  order: number;
}

export interface UIConceptUpdateRequest {
  id: string;
  title?: string;
  order?: number;
  status?: 'active' | 'inactive' | 'deleted'; // Add this
}

// Concept AI Content Models

/**
 * Image metadata returned from preload endpoints
 */
export interface UIImageMetadata {
  image_tag: string;
  storage_type: 'base64' | 'url';
  image_data: string | null; // base64 encoded image data
  image_url: string | null; // URL if storage_type is 'url'
  mime_type: string;
  alt_text: string;
  caption: string;
  width: number;
  height: number;
}

export interface UIConceptAIExplanation {
  id: string;
  text: string;
  images: string[]; // Array of image URLs (kept for backward compatibility)
}

export interface UIConceptAIExample {
  id: string;
  text: string;
  images: string[]; // Array of image URLs (kept for backward compatibility)
}

export interface UIConceptAIAssessmentQuestion {
  id: string;
  text: string;
  images: string[]; // Array of image URLs (kept for backward compatibility)
  explanation: string; // Explanation for the question
}

/**
 * Multi-language AI content structure
 * Key: Language code (ISO 639-1 or 639-2, e.g., 'en', 'hi', 'ta')
 * Value: Array of content items for that language
 */
export interface UIConceptAIContent {
  // Map of language code to explanations array
  explanations: Record<string, UIConceptAIExplanation[]>;
  // Map of language code to examples array
  examples: Record<string, UIConceptAIExample[]>;
  // Map of language code to assessment questions array
  assessmentQuestions: Record<string, UIConceptAIAssessmentQuestion[]>;
  // Map of language code to images array (new)
  images: Record<string, UIImageMetadata[]>;
  // List of language codes that have content (populated by AI service)
  supportedLanguages: string[];
  status: 'Draft' | 'Approved'; // Default is 'Draft'
}

// Platform Teacher UI Models





// View-only UI Models (created in service methods)
/**
 * Platform Teacher UI model - extends UiProfile with platform teacher-specific fields
 * Used for both summary table and detail/edit dialogs
 * assignedBoardSubjects is optional - populated for detail views, empty for summary views
 */
export interface UIPlatformTeacherSummary extends UiProfile {
  // Platform teacher-specific additional fields
  assignedSubjects: number;
  totalSubjects: number;
  lastActive?: string; // Alias for updated_at, kept for backward compatibility
  assignedBoardSubjects?: UIAssignedBoardSubject[]; // Optional - populated for detail views
}

export interface UIAssignedBoardSubject {
  id: string;
  subjectId: string;
  title: string;
  board: string;
  grade: number;
  status: 'active' | 'inactive' | 'expired';
  assigned_date: string;
  end_date?: string;
}

export interface UIPlatformTeacherStats {
  totalTeachers: number;
  activeTeachers: number;
  totalSubjectAssignments: number;
  unassignedSubjects: number;
  averageSubjectsPerTeacher: number;
}

// Textbook Upload & Extraction Models
export interface UITextbookUpload {
  subjectId: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  uploadStatus: 'uploading' | 'processing' | 'extracted' | 'failed';
  uploadedAt?: string;
  extractedContent?: UIExtractedContent;
  validationRequired: boolean;
}

export interface UIExtractedContent {
  lessons: UIExtractedLesson[];
  confidence: number;
  needsManualReview: boolean;
  extractedAt?: string;
}

export interface UIExtractedLesson {
  title: string;
  description?: string;
  order: number;
  topics: UIExtractedTopic[];
  confidence: number;
}

export interface UIExtractedTopic {
  title: string;
  description?: string;
  order: number;
  concepts: UIExtractedConcept[];
  confidence: number;
  chunkId?: string;  // MongoDB chunk ID from topic_chunks_raw
}

export interface UIExtractedConcept {
  title: string;
  order: number;
  aiExplanation?: string; // From AI service
  aiAssessment?: string[]; // AI-generated assessment questions from AI service
  confidence: number;
}

// Preload Generation Models
export interface UISubtopicMapping {
  concept_id: string;        // Supabase concept UUID - will be used as MongoDB subtopic_id
  title: string;             // Concept title
  order: number;             // Display order
}

export interface UIPreloadRequest {
  chunk_id: string;          // Required: MongoDB chunk ID from topic_chunks_raw
  grade_level?: string;      // Optional: Grade level for content generation
  topic_ids?: string[];      // Optional: Specific topic IDs within the chunk to preload (if empty, processes all)
  subtopic_mappings?: UISubtopicMapping[];  // CRITICAL: Maps Supabase concept IDs to ensure ID sync with MongoDB
}

export interface UIPreloadResponse {
  success: boolean;
  message: string;
  topics_processed?: number;
  errors?: string[];
}

// Content Validation Models
export interface UIContentValidation {
  subjectId: string;
  validationStatus: 'pending' | 'in_progress' | 'complete' | 'failed';
  validationSteps: UIContentValidationStep[];
  overallScore: number;
  needsManualReview: boolean;
  validatedAt?: string;
}

export interface UIContentValidationStep {
  step: string;
  status: 'pending' | 'passed' | 'failed' | 'needs_review';
  details: string;
  issues?: string[];
}

// School Enablement Models
export interface UISchoolEnablement {
  subjectId: string;
  enablementStatus: 'not_ready' | 'ready' | 'enabled';
  enabledDate?: string;
  enabledBy?: string;
  schoolsUsing: number;
  schoolsList?: string[]; // School names using this subject
}

// Subject Management Overview
export interface UISubjectManagementOverview {
  subject: UIBoardSubject;
  lessons: UILessonContent[];
  totalTopics: number;
  totalConcepts: number;
  status: 'incomplete' | 'complete' | 'published';
  textbookUpload?: UITextbookUpload;
  contentValidation: UIContentValidation;
  schoolEnablement: UISchoolEnablement;
}

// Question Bank Models
export interface UIQuestionBankOverview {
  subjectId: string;
  subjectName: string;
  totalQuestions: number; // Master list - no distinction between exam/practice
  needsReview: number;
  categorizedByMarks: Record<string, number>; // e.g., {"1-2": 50, "5": 30, "10": 20}
  categorizedByTopic: Record<string, number>; // Key is topic title, value is question count
}

export interface UIQuestion {
  id: string;
  topicId: string;
  topicTitle?: string; // Optional: for display purposes
  text: string;
  type: 'text' | 'mcq';
  options?: string[] | null;
  correctOption?: number | null;
  correctAnswer?: string | null;
  markCategory: number;
  explanation?: string | null;
  image?: string | null;
  questionCategory?: string | null;
  baseQuestionId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UIQuestionCreateRequest {
  topicId: string;
  text: string;
  type: 'text' | 'mcq';
  options?: string[];
  correctOption?: number;
  correctAnswer?: string;
  markCategory: number;
  explanation?: string;
  image?: string;
  questionCategory?: string;
  baseQuestionId?: string;
}

export interface UIQuestionUpdateRequest {
  topicId?: string;
  text?: string;
  type?: 'text' | 'mcq';
  options?: string[];
  correctOption?: number;
  correctAnswer?: string;
  markCategory?: number;
  explanation?: string;
  image?: string;
  questionCategory?: string;
  baseQuestionId?: string;
}

// AI Training Models
export interface UIAIResponse {
  id: string; // From AI service
  question: string; // Original question/context
  response: string; // AI-generated response
  context: {
    subjectId: string;
    topicId?: string;
    conceptId?: string;
  };
  confidence: number;
  reviewStatus: 'pending' | 'approved' | 'rejected' | 'needs_revision';
  createdAt: string;
}

export interface UITrainingDataStats {
  totalResponses: number;
  pendingReview: number;
  approved: number;
  rejected: number;
  flaggedForRetraining: number;
  lastUpdated: string;
}

// Guided AI Chat UI Models

/**
 * Base UI model for student maturity profile
 */
export interface UIStudentMaturityProfile {
  id: string;
  userId: string;
  gradeLevel?: string | null;
  vocabBand?: 'basic' | 'intermediate' | 'advanced' | null;
  calibratedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Base UI model for general chat thread
 */
export interface UIGeneralChatThread {
  id: string;
  userId: string;
  title?: string | null;
  currentStatus?: 'active' | 'archived' | null;
  authenticityScore?: number | null; // 0-100 (formerly integrityScore)
  createdAt: string;
  updatedAt: string;
}

/**
 * Chat metadata structure parsed from metadata_json
 */
export interface ChatMetadata {
  // Intent discovery fields
  intent_discovery_phase?: 'initial' | 'category_selected' | 'topic_asked' | 'type_asked' | 'source_asked' | 'work_details_asked' | 'complete' | null;
  primary_intent?: 'explore' | 'research' | 'schoolwork' | null;
  school_subject?: string | null;
  work_type?: 'qa' | 'essay' | 'analysis' | null;
  analysis_source_type?: 'text' | 'image' | 'url' | 'document' | 'audio' | 'video' | null;
  topic_or_subject?: string | null;
  
  // Original fields
  intent?: 'homework_help' | 'research' | 'casual' | 'text_analysis' | null;
  next_step_type?: 'checkpoint' | 'info_provided' | 'open' | null;
  scaffolding_stage?: 'intro' | 'body_1' | 'body_2' | 'conclusion' | 'identify_main_idea' | 'find_evidence' | 'formulate_thesis' | 'write_analysis' | 'none' | null;
  authenticity_flag?: 'clean' | 'copy_paste_attempt' | null; // (formerly integrity_flag)
  mode?: 'scaffolding' | 'research' | 'analysis' | null;
  current_section?: string | null;
  checkpoint_active?: boolean | null;
}

/**
 * Base UI model for general chat message
 */
export interface UIGeneralChatMessage {
  id: string;
  threadId: string;
  sender: 'user' | 'ai';
  content: string;
  metadata?: ChatMetadata | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Base UI model for parent-student invitation
 */
export interface UIParentStudentInvitation {
  id: string;
  parentId: string;
  studentEmail: string;
  linkingCode: string;
  expiresAt: string;
  usedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Base UI model for parent-student link
 */
export interface UIParentStudentLink {
  id: string;
  parentId: string;
  studentId: string;
  invitationId?: string | null;
  linkedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  // Display fields (populated by service)
  studentName?: string | null;
  studentEmail?: string | null;
}

/**
 * Base UI model for parent strict mode settings
 */
export interface UIParentStrictModeSettings {
  id: string;
  parentId: string;
  studentId: string;
  strictModeEnabled: boolean;
  enabledAt?: string | null;
  disabledAt?: string | null;
  createdAt: string;
  updatedAt: string;
  // Display fields (populated by service)
  studentName?: string | null;
}


/**
 * Authenticity dashboard UI model (for parent view)
 */
export interface UIAuthenticityDashboard {
  studentId: string;
  studentName: string;
  authenticityScore: number; // 0-100 (formerly integrityScore)
  scoreTrend?: 'up' | 'down' | 'stable' | null;
  threads: UIGeneralChatThread[];
  strictModeEnabled: boolean;
  recentActivity?: {
    threadId: string;
    threadTitle: string;
    lastMessageAt: string;
    authenticityScore: number;
  }[];
}

// CRUD Request Models for Guided AI Chat

export interface UIStudentMaturityProfileCreateRequest {
  userId: string;
  gradeLevel?: string;
  vocabBand?: 'basic' | 'intermediate' | 'advanced';
}

export interface UIStudentMaturityProfileUpdateRequest {
  id: string;
  gradeLevel?: string;
  vocabBand?: 'basic' | 'intermediate' | 'advanced';
}

export interface UIGeneralChatThreadCreateRequest {
  userId: string;
  title?: string;
}

export interface UIGeneralChatThreadUpdateRequest {
  id: string;
  title?: string;
  currentStatus?: 'active' | 'archived';
  authenticityScore?: number; // (formerly integrityScore)
}

export interface UIGeneralChatMessageCreateRequest {
  threadId: string;
  sender: 'user' | 'ai';
  content: string;
  metadata?: ChatMetadata;
}

export interface UIParentStudentInvitationCreateRequest {
  parentId: string;
  studentEmail: string;
}

export interface UIParentStrictModeSettingsUpdateRequest {
  id: string;
  strictModeEnabled: boolean;
}

// Teacher Class Dashboard Aggregation UI Models

/**
 * Per-student metrics for the teacher class dashboard.
 * Populated daily by pg_cron aggregation.
 */
export interface UIStudentClassMetrics {
  userId: string;
  studentName: string | null;
  aggregationDate: string;
  boardGradeSubjectId: string | null;
  subjectName?: string;
  totalTopics: number;
  taughtCount: number;
  revisedCount: number;
  practicedCount: number;
  learningProgressPct: number;
  needsAttention: boolean;
  needsAttentionReason: string | null;
  examAtRisk: boolean;
  examAtRiskReason: string | null;
  nextExamDate: string | null;
  /** Exam schedule title (e.g. "Half-yearly") when nextExamDate is set; populated by service. */
  nextExamScheduleTitle?: string | null;
  examPracticesCompleted: number;
  examPracticesTotal: number;
  /** Exam-scoped revision (next exam topics); matches student dashboard Upcoming Exam. When > 0 use for exam prep display. */
  examTopicsTotal: number;
  examTopicsRevised: number;
  /** Derived from needs_attention + exam_at_risk flags */
  status: 'on-track' | 'needs-attention' | 'exam-at-risk';
}

/**
 * Class-level KPI summary for the teacher class dashboard.
 * Populated daily by pg_cron aggregation.
 */
export interface UIClassDashboardSummary {
  aggregationDate: string;
  teacherId?: string;
  schoolId: string | null;
  schoolGradeId: string | null;
  boardGradeSubjectId: string | null;
  subjectName?: string;
  grade?: number;
  totalStudents: number;
  avgLearningProgressPct: number;
  needsAttentionCount: number;
  examAtRiskCount: number;
  onTrackCount: number;
  /** True when aggregation_date < today (data is stale) */
  isOutdated: boolean;
}

