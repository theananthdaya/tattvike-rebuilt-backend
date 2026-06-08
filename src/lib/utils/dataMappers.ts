import { Profiles, StudentTopicConceptProgress, StudentExamTopicConceptProgress, StudentTopicRevisionChatMessages, Schools, Languages, Boards, BoardGradeSubjects, Groups, BoardGradeSubjectLessons, BoardGradeSubjectLessonTopics, BoardGradeSubjectLessonTopicConcepts, PracticeConfiguration, BoardGradeSubjectTopicQuestions, SchoolGradeSubjects, SchoolGrades, BoardGradeSubjectTeachingSchedule, SchoolGradeSubjectTeachingSchedule, StudentMaturityProfile, StudentGeneralChatThread, StudentGeneralChatMessage, ParentStudentInvitation, ParentStudentLink, ParentStrictModeSettings, StudentRegistrationRequest, DailyStudentClassMetrics, DailyClassDashboardSummary } from '../types/dataModels';
import { UiProfile, UiProfileCreateRequest, UiProfileUpdateRequest, UISchoolTeacherSummary, UIPlatformTeacherSummary, UiConceptProgress, UiChatMessage, UISchoolCreateRequest, UISchoolUpdateRequest, UILanguageCreateRequest, UILanguageUpdateRequest, UIBoardCreateRequest, UIBoardUpdateRequest, UIGroupCreateRequest, UIGroupUpdateRequest, UIBoardSubjectCreateRequest, UIBoardSubjectUpdateRequest, UILessonCreateRequest, UILessonUpdateRequest, UITopicCreateRequest, UITopicUpdateRequest, UIConceptCreateRequest, UIConceptUpdateRequest, UIPracticeConfiguration, UIBoardSubject, UILesson, UITopic, UIConcept, UIQuestion, UIQuestionCreateRequest, UIQuestionUpdateRequest, UISchoolSubject, UITeachingScheduleTopic, UISchoolTeachingScheduleUpdateRequest, UIStudentMaturityProfile, UIGeneralChatThread, UIGeneralChatThreadCreateRequest, UIGeneralChatMessage, ChatMetadata, UIParentStudentInvitation, UIParentStudentLink, UIParentStrictModeSettings, UIStudentRegistrationRequest, UIStudentClassMetrics, UIClassDashboardSummary } from '../types/uiModels';

/**
 * Maps a database profile to a UI profile
 * UiProfile uses snake_case to match database structure
 */
export function mapDbProfileToUiProfile(profile: Profiles): UiProfile {
  return {
    // BaseEntity fields
    id: profile.id,
    created_at: profile.created_at,
    updated_at: profile.updated_at,
    
    // Common profile fields
    first_name: profile.first_name || null,
    last_name: profile.last_name || null,
    full_name: profile.full_name || null,
    avatar_url: profile.avatar_url || null,
    role: profile.role,
    grade: profile.grade || null,
    school_id: profile.school_id || null,
    schoolName: null, // Will be populated by service layer if needed
    username: profile.username || null,
    created_by: profile.created_by || null,
    updated_by: profile.updated_by || null,
    
    // Role-specific fields
    qualifications: profile.qualifications || null,
    experience_years: profile.experience_years || null,
    specializations: profile.specializations || null,
    bio: profile.bio || null,
    contact_email: profile.contact_email || null,
    contact_phone: profile.contact_phone || null,
    status: profile.status || null,
    school_display_name: profile.school_display_name ?? null,
    school_display_address: profile.school_display_address ?? null,
    voice_name: profile.voice_name ?? null,
  };
}

/**
 * Maps a database student registration request to UI model (school admin queue).
 */
export function mapDbStudentRegistrationRequestToUI(
  row: StudentRegistrationRequest,
  schoolName?: string | null
): UIStudentRegistrationRequest {
  return {
    id: row.id,
    user_id: row.user_id ?? null,
    school_id: row.school_id,
    schoolName: schoolName ?? undefined,
    requested_grade: row.requested_grade,
    status: row.status,
    requested_at: row.requested_at,
    reviewed_at: row.reviewed_at ?? null,
    reviewed_by: row.reviewed_by ?? null,
    email: row.email ?? null,
    first_name: row.first_name ?? null,
    last_name: row.last_name ?? null
  };
}

/**
 * Maps a database subject topic concept progress to a UI concept progress
 */
export function mapDbTopicConceptProgressToUiConceptProgress(conceptProgress: StudentTopicConceptProgress): UiConceptProgress {
  return {
    id: conceptProgress.id,
    userId: conceptProgress.user_id,
    topicId: conceptProgress.board_grade_subject_lesson_topic_id,
    conceptId: conceptProgress.board_grade_subject_lesson_topic_concept_id,
    isReviewed: conceptProgress.is_reviewed,
    reviewedAt: conceptProgress.reviewed_at
  };
}

/**
 * Maps a database exam topic concept progress to a UI concept progress
 */
export function mapDbExamTopicConceptProgressToUiConceptProgress(conceptProgress: StudentExamTopicConceptProgress): UiConceptProgress {
  return {
    id: conceptProgress.id,
    userId: conceptProgress.user_id,
    topicId: conceptProgress.school_grade_exam_topic_id,
    conceptId: conceptProgress.board_grade_subject_lesson_topic_concept_id,
    isReviewed: conceptProgress.is_reviewed,
    reviewedAt: conceptProgress.reviewed_at
  };
}

/**
 * Maps a UI concept progress to a database subject topicconcept progress
 */
export function mapUiConceptProgressToDbTopicConceptProgress(uiProgress: UiConceptProgress): Partial<StudentTopicConceptProgress> {
  return {
    id: uiProgress.id,
    user_id: uiProgress.userId,
    board_grade_subject_lesson_topic_concept_id: uiProgress.conceptId,
    is_reviewed: uiProgress.isReviewed,
    reviewed_at: uiProgress.reviewedAt
  };
}

/**
 * Maps a UI concept progress to a database exam topic concept progress
 */
export function mapUiConceptProgressToDbExamTopicConceptProgress(uiProgress: UiConceptProgress): Partial<StudentExamTopicConceptProgress> {
  return {
    id: uiProgress.id,
    user_id: uiProgress.userId,
    board_grade_subject_lesson_topic_concept_id: uiProgress.conceptId,
    is_reviewed: uiProgress.isReviewed,
    reviewed_at: uiProgress.reviewedAt
  };
}

/**
 * Maps a database chat message to a UI chat message
 */
export function mapDbChatMessageToUiChatMessage(chatMessage: StudentTopicRevisionChatMessages): UiChatMessage {
  return {
    id: chatMessage.id,
    sender: chatMessage.sender,
    content: chatMessage.content,
    timestamp: new Date(chatMessage.created_at),
    isHighlighted: chatMessage.is_highlighted,
    suggestedQuestions: chatMessage.suggested_questions
  };
}

/**
 * Maps a UI chat message to a database chat message
 */
export function mapUiChatMessageToDbChatMessage(uiMessage: UiChatMessage, userId: string, topicId: string, isExamTopic: boolean): Partial<StudentTopicRevisionChatMessages> {
  return {
    user_id: userId,
    topic_id: topicId,
    is_exam_topic: isExamTopic,
    sender: uiMessage.sender,
    content: uiMessage.content,
    is_highlighted: uiMessage.isHighlighted,
    suggested_questions: uiMessage.suggestedQuestions,
    created_at: uiMessage.timestamp.toISOString()
  };
}

/**
 * Maps a UI school create request to a database school
 */
export function mapUiSchoolCreateRequestToDbSchool(uiRequest: UISchoolCreateRequest): Partial<Schools> {
  return {
    group_id: uiRequest.groupId,
    board_id: uiRequest.boardId,
    title: uiRequest.title,
    contact_email: uiRequest.contactEmail,
    contact_phone: uiRequest.contactPhone,
    address: uiRequest.address,
    logo_url: uiRequest.logoUrl
  };
}

/**
 * Maps a UI school update request to a database school
 */
export function mapUiSchoolUpdateRequestToDbSchool(uiRequest: UISchoolUpdateRequest): Partial<Schools> {
  const dbSchool: Partial<Schools> = {};
  
  if (uiRequest.groupId !== undefined) dbSchool.group_id = uiRequest.groupId;
  if (uiRequest.boardId !== undefined) dbSchool.board_id = uiRequest.boardId;
  if (uiRequest.title !== undefined) dbSchool.title = uiRequest.title;
  if (uiRequest.contactEmail !== undefined) dbSchool.contact_email = uiRequest.contactEmail;
  if (uiRequest.contactPhone !== undefined) dbSchool.contact_phone = uiRequest.contactPhone;
  if (uiRequest.address !== undefined) dbSchool.address = uiRequest.address;
  if (uiRequest.logoUrl !== undefined) dbSchool.logo_url = uiRequest.logoUrl;
  
  return dbSchool;
}

/**
 * Maps a UI language create request to a database language
 */
export function mapUiLanguageCreateRequestToDbLanguage(uiRequest: UILanguageCreateRequest): Partial<Languages> {
  return {
    code: uiRequest.code,
    name: uiRequest.name,
    native_name: uiRequest.nativeName,
    status: uiRequest.status,
    is_default: uiRequest.isDefault,
    ai_support: uiRequest.aiSupport
  };
}

/**
 * Maps a UI language update request to a database language
 */
export function mapUiLanguageUpdateRequestToDbLanguage(uiRequest: UILanguageUpdateRequest): Partial<Languages> {
  const dbLanguage: Partial<Languages> = {};
  
  if (uiRequest.code !== undefined) dbLanguage.code = uiRequest.code;
  if (uiRequest.name !== undefined) dbLanguage.name = uiRequest.name;
  if (uiRequest.nativeName !== undefined) dbLanguage.native_name = uiRequest.nativeName;
  if (uiRequest.status !== undefined) dbLanguage.status = uiRequest.status;
  if (uiRequest.isDefault !== undefined) dbLanguage.is_default = uiRequest.isDefault;
  if (uiRequest.aiSupport !== undefined) dbLanguage.ai_support = uiRequest.aiSupport;
  
  return dbLanguage;
}

// Board Data Mappers
export function mapUiBoardCreateRequestToDbBoard(uiRequest: UIBoardCreateRequest): Partial<Boards> {
  return {
    title: uiRequest.title,
    description: uiRequest.description,
    country_code: uiRequest.countryCode
  };
}

export function mapUiBoardUpdateRequestToDbBoard(uiRequest: UIBoardUpdateRequest): Partial<Boards> {
  const dbBoard: Partial<Boards> = {};
  
  if (uiRequest.title !== undefined) dbBoard.title = uiRequest.title;
  if (uiRequest.description !== undefined) dbBoard.description = uiRequest.description;
  if (uiRequest.countryCode !== undefined) dbBoard.country_code = uiRequest.countryCode;
  
  return dbBoard;
}

// Group Data Mappers
export function mapUiGroupCreateRequestToDbGroup(uiRequest: UIGroupCreateRequest): Partial<Groups> {
  return {
    title: uiRequest.title
  };
}

export function mapUiGroupUpdateRequestToDbGroup(uiRequest: UIGroupUpdateRequest): Partial<Groups> {
  const dbGroup: Partial<Groups> = {};
  
  if (uiRequest.title !== undefined) dbGroup.title = uiRequest.title;
  
  return dbGroup;
}

// Platform Teacher Board Subject Mappers (Full entity operations)
export function mapUiBoardSubjectCreateRequestToDbSubject(uiRequest: UIBoardSubjectCreateRequest): Partial<BoardGradeSubjects> {
  return {
    board_grade_id: uiRequest.boardGradeId,
    title: uiRequest.title,
    description: uiRequest.description,
    image_url: uiRequest.imageUrl,
    total_lessons: uiRequest.totalLessons,
    version: uiRequest.version,
    published_year: uiRequest.publishedYear,
    textbook_file: uiRequest.textbookFile
  };
}

export function mapUiBoardSubjectUpdateRequestToDbSubject(uiRequest: UIBoardSubjectUpdateRequest): Partial<BoardGradeSubjects> {
  const dbSubject: Partial<BoardGradeSubjects> = {};
  
  if (uiRequest.title !== undefined) dbSubject.title = uiRequest.title;
  if (uiRequest.description !== undefined) dbSubject.description = uiRequest.description;
  if (uiRequest.imageUrl !== undefined) dbSubject.image_url = uiRequest.imageUrl;
  if (uiRequest.totalLessons !== undefined) dbSubject.total_lessons = uiRequest.totalLessons;
  if (uiRequest.version !== undefined) dbSubject.version = uiRequest.version;
  if (uiRequest.publishedYear !== undefined) dbSubject.published_year = uiRequest.publishedYear;
  if (uiRequest.textbookFile !== undefined) dbSubject.textbook_file = uiRequest.textbookFile;
  
  return dbSubject;
}

// Lesson Mappers (Full entity operations)
export function mapUiLessonCreateRequestToDbLesson(uiRequest: UILessonCreateRequest): Partial<BoardGradeSubjectLessons> {
  return {
    board_grade_subject_id: uiRequest.subjectId,
    title: uiRequest.title,
    description: uiRequest.description,
    order_number: uiRequest.order
  };
}

export function mapUiLessonUpdateRequestToDbLesson(uiRequest: UILessonUpdateRequest): Partial<BoardGradeSubjectLessons> {
  const dbLesson: Partial<BoardGradeSubjectLessons> = {};
  
  if (uiRequest.title !== undefined) dbLesson.title = uiRequest.title;
  if (uiRequest.description !== undefined) dbLesson.description = uiRequest.description;
  if (uiRequest.order !== undefined) dbLesson.order_number = uiRequest.order;
  if (uiRequest.status !== undefined) dbLesson.status = uiRequest.status;
  
  return dbLesson;
}

// Topic Mappers (Full entity operations)
export function mapUiTopicCreateRequestToDbTopic(uiRequest: UITopicCreateRequest): Partial<BoardGradeSubjectLessonTopics> {
  return {
    board_grade_subject_lesson_id: uiRequest.lessonId,
    title: uiRequest.title,
    description: uiRequest.description,
    order_number: uiRequest.order
  };
}

export function mapUiTopicUpdateRequestToDbTopic(uiRequest: UITopicUpdateRequest): Partial<BoardGradeSubjectLessonTopics> {
  const dbTopic: Partial<BoardGradeSubjectLessonTopics> = {};
  
  if (uiRequest.title !== undefined) dbTopic.title = uiRequest.title;
  if (uiRequest.description !== undefined) dbTopic.description = uiRequest.description;
  if (uiRequest.order !== undefined) dbTopic.order_number = uiRequest.order;
  if (uiRequest.status !== undefined) dbTopic.status = uiRequest.status;
  
  return dbTopic;
}

// Concept Mappers (Full entity operations)
export function mapUiConceptCreateRequestToDbConcept(uiRequest: UIConceptCreateRequest): Partial<BoardGradeSubjectLessonTopicConcepts> {
  return {
    board_grade_subject_lesson_topic_id: uiRequest.topicId,
    title: uiRequest.title,
    order_number: uiRequest.order
  };
}

export function mapUiConceptUpdateRequestToDbConcept(uiRequest: UIConceptUpdateRequest): Partial<BoardGradeSubjectLessonTopicConcepts> {
  const dbConcept: Partial<BoardGradeSubjectLessonTopicConcepts> = {};
  
  if (uiRequest.title !== undefined) dbConcept.title = uiRequest.title;
  if (uiRequest.order !== undefined) dbConcept.order_number = uiRequest.order;
  if (uiRequest.status !== undefined) dbConcept.status = uiRequest.status;
  
  return dbConcept;
}

// Platform Teacher Data Mappers (CRUD operations only)
/**
 * Maps a UI profile create request to a database profile
 */
export function mapUiProfileCreateRequestToDbProfile(uiRequest: UiProfileCreateRequest): Partial<Profiles> {
  const dbProfile: Partial<Profiles> = {
    first_name: uiRequest.first_name,
    last_name: uiRequest.last_name,
    full_name: `${uiRequest.first_name} ${uiRequest.last_name}`.trim(),
    username: uiRequest.contact_email, // Username = email for login
    role: uiRequest.role,
    contact_email: uiRequest.contact_email,
    contact_phone: uiRequest.contact_phone || null,
    status: 'active'
  };
  
  // Optional fields
  if (uiRequest.school_id !== undefined) dbProfile.school_id = uiRequest.school_id || null;
  if (uiRequest.grade !== undefined) dbProfile.grade = uiRequest.grade || null;
  if (uiRequest.qualifications !== undefined) dbProfile.qualifications = uiRequest.qualifications || null;
  if (uiRequest.experience_years !== undefined) dbProfile.experience_years = uiRequest.experience_years || null;
  if (uiRequest.specializations !== undefined) dbProfile.specializations = uiRequest.specializations || null;
  if (uiRequest.bio !== undefined) dbProfile.bio = uiRequest.bio || null;
  
  return dbProfile;
}

/**
 * Maps a UI profile update request to a database profile
 */
export function mapUiProfileUpdateRequestToDbProfile(uiRequest: UiProfileUpdateRequest): Partial<Profiles> {
  const dbProfile: Partial<Profiles> = {};
  
  if (uiRequest.first_name !== undefined) {
    dbProfile.first_name = uiRequest.first_name;
    // Update full_name if either name changes
    if (uiRequest.last_name !== undefined) {
      dbProfile.full_name = `${uiRequest.first_name} ${uiRequest.last_name}`.trim();
    }
  }
  if (uiRequest.last_name !== undefined) {
    dbProfile.last_name = uiRequest.last_name;
    // Update full_name if either name changes
    if (uiRequest.first_name !== undefined) {
      dbProfile.full_name = `${uiRequest.first_name} ${uiRequest.last_name}`.trim();
    }
  }
  if (uiRequest.contact_email !== undefined) {
    dbProfile.username = uiRequest.contact_email; // Username = email for login
    dbProfile.contact_email = uiRequest.contact_email;
  }
  if (uiRequest.contact_phone !== undefined) dbProfile.contact_phone = uiRequest.contact_phone || null;
  if (uiRequest.grade !== undefined) dbProfile.grade = uiRequest.grade || null;
  if (uiRequest.qualifications !== undefined) dbProfile.qualifications = uiRequest.qualifications || null;
  if (uiRequest.experience_years !== undefined) dbProfile.experience_years = uiRequest.experience_years || null;
  if (uiRequest.specializations !== undefined) dbProfile.specializations = uiRequest.specializations || null;
  if (uiRequest.bio !== undefined) dbProfile.bio = uiRequest.bio || null;
  if (uiRequest.status !== undefined) dbProfile.status = uiRequest.status || null;
  if (uiRequest.voice_name !== undefined) dbProfile.voice_name = uiRequest.voice_name || null;
  
  return dbProfile;
}

/**
 * Maps a database profile to a UI school teacher summary
 * Note: assignedSubjects and assignedSchoolSubjects should be populated by service layer after calling this
 */
export function mapDbProfileToUISchoolTeacherSummary(profile: Profiles): UISchoolTeacherSummary {
  const baseProfile = mapDbProfileToUiProfile(profile);
  return {
    ...baseProfile,
    assignedSubjects: 0, // Will be populated by service layer
    assignedSchoolSubjects: undefined // Will be populated by service layer for detail views
  };
}

/**
 * Maps a database school grade subject to a UI school subject
 * @param schoolGradeSubject - The school grade subject from database
 * @param schoolGrade - The school grade (for grade number)
 * @param boardSubject - The board grade subject (for subject name)
 * @returns UISchoolSubject (UI model)
 */
export function mapDbSchoolGradeSubjectToUISchoolSubject(
  schoolGradeSubject: SchoolGradeSubjects,
  schoolGrade: SchoolGrades,
  boardSubject: BoardGradeSubjects
): UISchoolSubject {
  return {
    id: schoolGradeSubject.id,
    schoolGradeSubjectId: schoolGradeSubject.id,
    schoolGradeId: schoolGradeSubject.school_grade_id || '',
    grade: schoolGrade.grade,
    subjectName: boardSubject.title,
    boardGradeSubjectId: schoolGradeSubject.board_grade_subject_id || ''
  };
}

/**
 * Maps a database profile to a UI platform teacher summary
 * Note: assignedSubjects, totalSubjects, lastActive, assignedBoardSubjects should be populated by service layer
 */
export function mapDbProfileToUIPlatformTeacherSummary(profile: Profiles): UIPlatformTeacherSummary {
  const baseProfile = mapDbProfileToUiProfile(profile);
  return {
    ...baseProfile,
    assignedSubjects: 0, // Will be populated by service layer
    totalSubjects: 0, // Will be populated by service layer
    lastActive: profile.updated_at,
    assignedBoardSubjects: undefined // Will be populated by service layer for detail views
  };
}

/**
 * Maps a database practice configuration to a UI practice configuration
 */
export function mapDbPracticeConfigurationToUIPracticeConfiguration(config: PracticeConfiguration): UIPracticeConfiguration {
  return {
    id: config.id,
    type: config.type,
    noOf1MarkQuestions: config.no_of_1mark_questions,
    noOf2MarkQuestions: config.no_of_2mark_questions,
    noOf5MarkQuestions: config.no_of_5mark_questions,
    noOf10MarkQuestions: config.no_of_10mark_questions,
    noOf15MarkQuestions: config.no_of_15mark_questions,
    totalMarks: config.total_marks,
    totalTime: config.total_time,
    createdAt: config.created_at,
    updatedAt: config.updated_at
  };
}

// Platform Teacher UI Model Mappers (Data Model → UI Model)

/**
 * Maps a database board grade subject to a UI board subject
 * Note: boardTitle and grade should be populated by service layer when board/grade info is available
 */
export function mapDbBoardSubjectToUIBoardSubject(subject: BoardGradeSubjects): UIBoardSubject {
  return {
    id: subject.id,
    title: subject.title,
    description: subject.description || undefined,
    imageUrl: subject.image_url || undefined,
    boardGradeId: subject.board_grade_id || '',
    boardTitle: undefined, // Will be populated by service layer
    grade: undefined, // Will be populated by service layer
    totalLessons: subject.total_lessons || undefined,
    practiceConfigurationId: subject.practice_configuration_id || undefined,
    status: subject.status,
    version: subject.version || undefined,
    publishedYear: subject.published_year || undefined,
    textbookFile: subject.textbook_file || undefined,
    publishedAt: subject.published_at || undefined,
    publishedBy: subject.published_by || undefined,
    createdAt: subject.created_at,
    updatedAt: subject.updated_at
  };
}

/**
 * Maps a database lesson to a UI lesson
 */
export function mapDbLessonToUILesson(lesson: BoardGradeSubjectLessons): UILesson {
  return {
    id: lesson.id,
    subjectId: lesson.board_grade_subject_id || '',
    title: lesson.title,
    description: lesson.description || undefined,
    order: lesson.order_number,
    status: lesson.status,
    createdAt: lesson.created_at,
    updatedAt: lesson.updated_at
  };
}

/**
 * Maps a database topic to a UI topic
 */
export function mapDbTopicToUITopic(topic: BoardGradeSubjectLessonTopics): UITopic {
  return {
    id: topic.id,
    lessonId: topic.board_grade_subject_lesson_id || '',
    title: topic.title,
    description: topic.description || undefined,
    content: topic.content || undefined,
    order: topic.order_number,
    status: topic.status,
    createdAt: topic.created_at,
    updatedAt: topic.updated_at
  };
}

/**
 * Maps a database concept to a UI concept
 */
export function mapDbConceptToUIConcept(concept: BoardGradeSubjectLessonTopicConcepts): UIConcept {
  return {
    id: concept.id,
    topicId: concept.board_grade_subject_lesson_topic_id || '',
    title: concept.title,
    order: concept.order_number,
    status: concept.status,
    createdAt: concept.created_at,
    updatedAt: concept.updated_at
  };
}

/**
 * Maps a database question to a UI question
 */
export function mapDbQuestionToUIQuestion(question: BoardGradeSubjectTopicQuestions, topicTitle?: string): UIQuestion {
  return {
    id: question.id,
    topicId: question.board_grade_subject_lesson_topic_id || '',
    topicTitle,
    text: question.text,
    type: question.type,
    options: question.options || null,
    correctOption: question.correct_option ?? null,
    correctAnswer: question.correct_answer || null,
    markCategory: question.mark_category,
    explanation: question.explanation || null,
    image: question.image || null,
    questionCategory: question.question_category || null,
    baseQuestionId: question.base_question_id || null,
    createdAt: question.created_at,
    updatedAt: question.updated_at
  };
}

/**
 * Maps a UI question create request to a database question
 */
export function mapUIQuestionCreateRequestToDbQuestion(request: UIQuestionCreateRequest): Partial<BoardGradeSubjectTopicQuestions> {
  return {
    board_grade_subject_lesson_topic_id: request.topicId,
    text: request.text,
    type: request.type,
    options: request.options || null,
    correct_option: request.correctOption ?? null,
    correct_answer: request.correctAnswer || null,
    mark_category: request.markCategory,
    explanation: request.explanation || null,
    image: request.image || null,
    question_category: request.questionCategory || null,
    base_question_id: request.baseQuestionId || null
  };
}

/**
 * Maps a UI question update request to a database question update
 */
export function mapUIQuestionUpdateRequestToDbQuestion(request: UIQuestionUpdateRequest): Partial<BoardGradeSubjectTopicQuestions> {
  const update: Partial<BoardGradeSubjectTopicQuestions> = {};
  
  if (request.topicId !== undefined) {
    update.board_grade_subject_lesson_topic_id = request.topicId;
  }
  if (request.text !== undefined) {
    update.text = request.text;
  }
  if (request.type !== undefined) {
    update.type = request.type;
  }
  if (request.options !== undefined) {
    update.options = request.options || null;
  }
  if (request.correctOption !== undefined) {
    update.correct_option = request.correctOption ?? null;
  }
  if (request.correctAnswer !== undefined) {
    update.correct_answer = request.correctAnswer || null;
  }
  if (request.markCategory !== undefined) {
    update.mark_category = request.markCategory;
  }
  if (request.explanation !== undefined) {
    update.explanation = request.explanation || null;
  }
  if (request.image !== undefined) {
    update.image = request.image || null;
  }
  if (request.questionCategory !== undefined) {
    update.question_category = request.questionCategory || null;
  }
  if (request.baseQuestionId !== undefined) {
    update.base_question_id = request.baseQuestionId || null;
  }
  
  return update;
}

/**
 * Maps a database teaching schedule to a UI teaching schedule topic
 */
export function mapDbTeachingScheduleToUITeachingScheduleTopic(
  db: BoardGradeSubjectTeachingSchedule
): UITeachingScheduleTopic {
  const startDate = new Date(db.scheduled_start_date);
  const endDate = new Date(db.scheduled_end_date);
  const durationDays = Math.ceil(
    (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  ) + 1;

  return {
    topicId: db.board_grade_subject_lesson_topic_id,
    topicTitle: '', // Will be populated by service layer
    scheduledStartDate: db.scheduled_start_date,
    scheduledEndDate: db.scheduled_end_date,
    durationDays,
  };
}

/**
 * Maps a UI teaching schedule topic to a database teaching schedule
 */
export function mapUITeachingScheduleTopicToDbTeachingSchedule(
  ui: UITeachingScheduleTopic,
  subjectId: string,
  academicYearId: string,
  userId: string
): Partial<BoardGradeSubjectTeachingSchedule> {
  return {
    board_grade_subject_id: subjectId,
    board_grade_academic_year_id: academicYearId,
    board_grade_subject_lesson_topic_id: ui.topicId,
    scheduled_start_date: ui.scheduledStartDate,
    scheduled_end_date: ui.scheduledEndDate,
    created_by: userId,
    updated_by: userId,
  };
}

/**
 * Maps a database school teaching schedule row to a UI teaching schedule topic.
 * topicTitle is left empty; service layer populates it from topic lookup.
 */
export function mapDbSchoolTeachingScheduleToUITeachingScheduleTopic(
  db: SchoolGradeSubjectTeachingSchedule
): UITeachingScheduleTopic {
  const startDate = new Date(db.scheduled_start_date);
  const endDate = new Date(db.scheduled_end_date);
  const durationDays = Math.ceil(
    (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  ) + 1;

  return {
    topicId: db.board_grade_subject_lesson_topic_id,
    topicTitle: '', // Will be populated by service layer
    scheduledStartDate: db.scheduled_start_date,
    scheduledEndDate: db.scheduled_end_date,
    durationDays,
    isTaught: db.is_taught ?? false,
    taughtDate: db.taught_date ?? null,
  };
}

/**
 * Maps a UI teaching schedule topic to a database school teaching schedule (for create/insert).
 */
export function mapUITeachingScheduleTopicToDbSchoolTeachingSchedule(
  ui: UITeachingScheduleTopic,
  schoolSubjectId: string,
  academicYearId: string,
  userId: string
): Partial<SchoolGradeSubjectTeachingSchedule> {
  return {
    school_grade_subject_id: schoolSubjectId,
    school_grade_academic_year_id: academicYearId,
    board_grade_subject_lesson_topic_id: ui.topicId,
    scheduled_start_date: ui.scheduledStartDate,
    scheduled_end_date: ui.scheduledEndDate,
    is_taught: ui.isTaught ?? false,
    taught_date: ui.taughtDate ?? null,
    created_by: userId,
    updated_by: userId,
  };
}

/**
 * Payload for mapping to DB update (subset of update request fields that are persisted).
 * Used so the service can pass only resolved update fields without full request.
 */
export type UISchoolTeachingScheduleUpdatePayload = Pick<
  UISchoolTeachingScheduleUpdateRequest,
  'scheduledStartDate' | 'scheduledEndDate' | 'updatedBy'
> & { isTaught?: boolean; taughtDate?: string | null };

/**
 * Maps a school teaching schedule update payload to a partial DB row for update.
 * Only includes is_taught and taught_date when present (so optional fields are not overwritten with undefined).
 */
export function mapUISchoolTeachingScheduleUpdateRequestToDbSchoolTeachingSchedule(
  request: UISchoolTeachingScheduleUpdatePayload
): Partial<SchoolGradeSubjectTeachingSchedule> {
  const update: Partial<SchoolGradeSubjectTeachingSchedule> = {
    scheduled_start_date: request.scheduledStartDate,
    scheduled_end_date: request.scheduledEndDate,
    updated_by: request.updatedBy,
  };
  if (request.isTaught !== undefined) {
    update.is_taught = request.isTaught;
  }
  if (request.taughtDate !== undefined) {
    update.taught_date = request.taughtDate;
  }
  return update;
}

// Guided AI Chat Data Mappers

/**
 * Maps a database maturity profile to a UI maturity profile
 */
export function mapDbMaturityProfileToUi(profile: StudentMaturityProfile): UIStudentMaturityProfile {
  return {
    id: profile.id,
    userId: profile.user_id,
    gradeLevel: profile.grade_level || null,
    vocabBand: profile.vocab_band || null,
    calibratedAt: profile.calibrated_at || null,
    createdAt: profile.created_at,
    updatedAt: profile.updated_at,
  };
}

/**
 * Maps a UI maturity profile to a database maturity profile
 */
export function mapUiMaturityProfileToDb(ui: UIStudentMaturityProfile): Partial<StudentMaturityProfile> {
  return {
    user_id: ui.userId,
    grade_level: ui.gradeLevel || null,
    vocab_band: ui.vocabBand || null,
    calibrated_at: ui.calibratedAt || null,
  };
}

/**
 * Maps a database chat thread to a UI chat thread
 */
export function mapDbThreadToUi(thread: StudentGeneralChatThread): UIGeneralChatThread {
  return {
    id: thread.id,
    userId: thread.user_id,
    title: thread.title || null,
    currentStatus: thread.current_status || null,
    authenticityScore: thread.authenticity_score || null,
    createdAt: thread.created_at,
    updatedAt: thread.updated_at,
  };
}

/**
 * Maps a UI chat thread to a database chat thread
 */
export function mapUiThreadToDb(ui: UIGeneralChatThread): Partial<StudentGeneralChatThread> {
  return {
    user_id: ui.userId,
    title: ui.title || null,
    current_status: ui.currentStatus || null,
    authenticity_score: ui.authenticityScore || null,
  };
}

/**
 * Maps a UI chat thread create request to a database chat thread
 */
export function mapUiThreadCreateRequestToDb(ui: UIGeneralChatThreadCreateRequest): Partial<StudentGeneralChatThread> {
  return {
    user_id: ui.userId,
    title: ui.title || null,
  };
}

/**
 * Maps a database chat message to a UI chat message
 * Parses metadata_json into ChatMetadata structure
 */
export function mapDbMessageToUi(message: StudentGeneralChatMessage): UIGeneralChatMessage {
  let metadata: ChatMetadata | null = null;
  if (message.metadata_json) {
    try {
      metadata = message.metadata_json as ChatMetadata;
    } catch (error) {
      console.error('[DataMapper] Error parsing metadata_json:', error);
    }
  }

  return {
    id: message.id,
    threadId: message.thread_id,
    sender: message.sender,
    content: message.content,
    metadata: metadata,
    createdAt: message.created_at,
    updatedAt: message.updated_at,
  };
}

/**
 * Maps a UI chat message to a database chat message
 * Serializes ChatMetadata to metadata_json
 */
export function mapUiMessageToDb(ui: UIGeneralChatMessage): Partial<StudentGeneralChatMessage> {
  return {
    thread_id: ui.threadId,
    sender: ui.sender,
    content: ui.content,
    metadata_json: (ui.metadata as Record<string, unknown>) || null,
  };
}

/**
 * Maps a database parent-student invitation to a UI invitation
 */
export function mapDbInvitationToUi(invitation: ParentStudentInvitation): UIParentStudentInvitation {
  return {
    id: invitation.id,
    parentId: invitation.parent_id,
    studentEmail: invitation.student_email,
    linkingCode: invitation.linking_code,
    expiresAt: invitation.expires_at,
    usedAt: invitation.used_at || null,
    createdAt: invitation.created_at,
    updatedAt: invitation.updated_at,
  };
}

/**
 * Maps a UI invitation to a database invitation
 */
export function mapUiInvitationToDb(ui: UIParentStudentInvitation): Partial<ParentStudentInvitation> {
  return {
    parent_id: ui.parentId,
    student_email: ui.studentEmail,
    linking_code: ui.linkingCode,
    expires_at: ui.expiresAt,
    used_at: ui.usedAt || null,
  };
}

/**
 * Maps a database parent-student link to a UI link
 */
export function mapDbLinkToUi(link: ParentStudentLink): UIParentStudentLink {
  return {
    id: link.id,
    parentId: link.parent_id,
    studentId: link.student_id,
    invitationId: link.invitation_id || null,
    linkedAt: link.linked_at || null,
    createdAt: link.created_at,
    updatedAt: link.updated_at,
    studentName: null, // Will be populated by service layer
    studentEmail: null, // Will be populated by service layer
  };
}

/**
 * Maps a UI link to a database link
 */
export function mapUiLinkToDb(ui: UIParentStudentLink): Partial<ParentStudentLink> {
  return {
    parent_id: ui.parentId,
    student_id: ui.studentId,
    invitation_id: ui.invitationId || null,
    linked_at: ui.linkedAt || null,
  };
}

/**
 * Maps a database strict mode settings to UI settings
 */
export function mapDbStrictModeToUi(settings: ParentStrictModeSettings): UIParentStrictModeSettings {
  return {
    id: settings.id,
    parentId: settings.parent_id,
    studentId: settings.student_id,
    strictModeEnabled: settings.strict_mode_enabled,
    enabledAt: settings.enabled_at || null,
    disabledAt: settings.disabled_at || null,
    createdAt: settings.created_at,
    updatedAt: settings.updated_at,
    studentName: null, // Will be populated by service layer
  };
}

/**
 * Maps a UI strict mode settings to database settings
 */
export function mapUiStrictModeToDb(ui: UIParentStrictModeSettings): Partial<ParentStrictModeSettings> {
  return {
    parent_id: ui.parentId,
    student_id: ui.studentId,
    strict_mode_enabled: ui.strictModeEnabled,
    enabled_at: ui.enabledAt || null,
    disabled_at: ui.disabledAt || null,
  };
}

// Teacher Class Dashboard Aggregation Mappers

/**
 * Maps DB daily_student_class_metrics row to UI model.
 * studentName is left null; service layer populates it.
 */
export function mapDbStudentClassMetricsToUi(row: DailyStudentClassMetrics): UIStudentClassMetrics {
  const status: UIStudentClassMetrics['status'] = row.exam_at_risk
    ? 'exam-at-risk'
    : row.needs_attention
      ? 'needs-attention'
      : 'on-track';

  return {
    userId: row.user_id,
    studentName: null, // populated by service layer
    aggregationDate: row.aggregation_date,
    boardGradeSubjectId: row.board_grade_subject_id,
    totalTopics: row.total_topics,
    taughtCount: row.taught_count,
    revisedCount: row.revised_count,
    practicedCount: row.practiced_count,
    learningProgressPct: Number(row.learning_progress_pct),
    needsAttention: row.needs_attention,
    needsAttentionReason: row.needs_attention_reason,
    examAtRisk: row.exam_at_risk,
    examAtRiskReason: row.exam_at_risk_reason,
    nextExamDate: row.next_exam_date,
    nextExamScheduleTitle: null, // populated by service from next_exam_id
    examPracticesCompleted: row.exam_practices_completed,
    examPracticesTotal: row.exam_practices_total,
    examTopicsTotal: Number(row.exam_topics_total ?? 0),
    examTopicsRevised: Number(row.exam_topics_revised ?? 0),
    status,
  };
}

/**
 * Maps DB daily_class_dashboard_summary row to UI model.
 * subjectName and grade are left undefined; service layer populates them.
 * teacherId is optional on the row (column removed); pass when in teacher context.
 */
export function mapDbClassDashboardSummaryToUi(
  row: DailyClassDashboardSummary,
  today: string,
  teacherId?: string
): UIClassDashboardSummary {
  return {
    aggregationDate: row.aggregation_date,
    teacherId,
    schoolId: row.school_id,
    schoolGradeId: row.school_grade_id,
    boardGradeSubjectId: row.board_grade_subject_id,
    totalStudents: row.total_students,
    avgLearningProgressPct: Number(row.avg_learning_progress_pct),
    needsAttentionCount: row.needs_attention_count,
    examAtRiskCount: row.exam_at_risk_count,
    onTrackCount: row.on_track_count,
    isOutdated: row.aggregation_date < today,
  };
}

