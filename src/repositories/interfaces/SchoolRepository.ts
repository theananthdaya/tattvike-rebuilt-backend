import { SchoolGrades, SchoolGradeSubjects, Schools, SchoolsWithRelations } from '@/lib/types/dataModels';

export interface SchoolRepository {
  // Existing methods
  getSchoolGradeBySchoolAndGrade(schoolId: string, grade: number): Promise<SchoolGrades | null>;
  getSchoolGradeSubjectsBySchoolGradeId(schoolGradeId: string): Promise<SchoolGradeSubjects[]>;
  getSchoolGradeSubjectById(schoolGradeSubjectId: string): Promise<SchoolGradeSubjects | null>;
  
  // New methods for platform admin
  getAllSchools(): Promise<Schools[]>;
  getSchoolById(id: string): Promise<Schools | null>;
  /** Schools excluding a group (e.g. for registration dropdown: B2B2C schools only). */
  getSchoolsExcludingGroupId(excludeGroupId: string): Promise<Schools[]>;
  /** Single school in a group for given board (e.g. Tattvik CBSE). */
  getSchoolByGroupAndBoard(groupId: string, boardId: string): Promise<Schools | null>;
  createSchool(schoolData: Partial<Schools>): Promise<Schools>;
  updateSchool(id: string, schoolData: Partial<Schools>): Promise<Schools>;
  deleteSchool(id: string): Promise<void>;
  
  // School grades methods
  getSchoolGrades(schoolId: string): Promise<SchoolGrades[]>;
  getSchoolGradeById(id: string): Promise<SchoolGrades | null>;
  createSchoolGrade(schoolGradeData: Partial<SchoolGrades>): Promise<SchoolGrades>;
  deleteSchoolGrade(id: string): Promise<void>;
  
  // Relationship methods
  getSchoolWithRelations(schoolId: string): Promise<SchoolsWithRelations | null>;
  getAllSchoolsWithRelations(): Promise<SchoolsWithRelations[]>;
  
  // School grade subjects update methods
  updateSchoolGradeSubject(id: string, data: Partial<SchoolGradeSubjects>): Promise<SchoolGradeSubjects>;
  updateSchoolGradeSubjectStatus(id: string, status: 'assigned' | 'in_use'): Promise<SchoolGradeSubjects>;
  markSchoolGradeSubjectInUse(id: string): Promise<SchoolGradeSubjects>;
  getSchoolGradeSubjectsByBoardSubjectId(boardGradeSubjectId: string): Promise<SchoolGradeSubjects[]>;
  
  // Methods with status filtering (status=null returns all records)
  getSchoolGradeBySchoolAndGradeByStatus(schoolId: string, grade: number, status: 'active' | 'inactive' | null): Promise<SchoolGrades | null>;
  getSchoolGradeSubjectsBySchoolGradeIdByStatus(schoolGradeId: string, status: 'assigned' | 'in_use' | null): Promise<SchoolGradeSubjects[]>;
} 