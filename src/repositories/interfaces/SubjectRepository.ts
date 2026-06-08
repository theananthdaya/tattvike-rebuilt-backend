import { BoardGradeSubjects, BoardGradeSubjectLessons, BoardGradeSubjectLessonTopics, StudentTopicProgress, SchoolGradeSubjects, PracticeConfiguration } from '@/lib/types/dataModels';

export interface SubjectRepository {
  getSubjects(boardGradeId: string): Promise<BoardGradeSubjects[]>;
  getAllSubjects(): Promise<BoardGradeSubjects[]>; // Get all subjects across all boards/grades
  getSubjectById(subjectId: string): Promise<BoardGradeSubjects | null>;
  getLessons(subjectId: string): Promise<BoardGradeSubjectLessons[]>;
  getLessonById(lessonId: string): Promise<BoardGradeSubjectLessons | null>;
  getAllProgressForSubject(userId: string, subjectId: string): Promise<StudentTopicProgress[]>;
  getSubjectsByTeacherId(teacherId: string): Promise<SchoolGradeSubjects[]>;
  getSubjectsByPlatformTeacher(platformTeacherId: string): Promise<BoardGradeSubjects[]>;
  
  // New methods for Platform Teacher workflow
  createBoardSubject(data: Partial<BoardGradeSubjects>): Promise<BoardGradeSubjects>;
  updateBoardSubject(id: string, data: Partial<BoardGradeSubjects>): Promise<BoardGradeSubjects>;
  updateSubjectStatus(id: string, status: 'incomplete' | 'complete' | 'published'): Promise<BoardGradeSubjects>;
  
  // Subject publishing and versioning
  publishSubject(id: string, publishedBy: string): Promise<BoardGradeSubjects>;
  unpublishSubject(id: string): Promise<BoardGradeSubjects>;
  updateTextbookFile(id: string, fileUrl: string): Promise<BoardGradeSubjects>;
  updateSubjectVersion(id: string, version: string, publishedYear: string): Promise<BoardGradeSubjects>;
  
  // Lesson CRUD operations
  createLesson(data: Partial<BoardGradeSubjectLessons>): Promise<BoardGradeSubjectLessons>;
  updateLesson(id: string, data: Partial<BoardGradeSubjectLessons>): Promise<BoardGradeSubjectLessons>;
  deleteLesson(id: string): Promise<void>;
  
  // Practice Configuration operations (subject-specific)
  // Note: Standalone practice configuration methods are in PracticeConfigurationRepository
  getSubjectPracticeConfiguration(subjectId: string): Promise<PracticeConfiguration | null>;
}