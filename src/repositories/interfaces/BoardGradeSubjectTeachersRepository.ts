import { BoardGradeSubjectTeachers, BoardGradeSubjects } from '@/lib/types/dataModels';

export interface BoardGradeSubjectTeachersRepository {
  // CRUD operations
  getAllAssignments(): Promise<BoardGradeSubjectTeachers[]>;
  getAssignmentById(id: string): Promise<BoardGradeSubjectTeachers | null>;
  createAssignment(data: Partial<BoardGradeSubjectTeachers>): Promise<BoardGradeSubjectTeachers>;
  updateAssignment(id: string, data: Partial<BoardGradeSubjectTeachers>): Promise<BoardGradeSubjectTeachers>;
  deleteAssignment(id: string): Promise<void>;
  
  // Query methods
  getAssignmentsByTeacher(platformTeacherId: string): Promise<BoardGradeSubjectTeachers[]>;
  getAssignmentsBySubject(boardGradeSubjectId: string): Promise<BoardGradeSubjectTeachers[]>;
  getActiveAssignmentsByTeacher(platformTeacherId: string): Promise<BoardGradeSubjectTeachers[]>;
  getUnassignedSubjects(): Promise<BoardGradeSubjects[]>;
  getAvailableSubjectsForTeacher(platformTeacherId: string): Promise<BoardGradeSubjects[]>;
}
