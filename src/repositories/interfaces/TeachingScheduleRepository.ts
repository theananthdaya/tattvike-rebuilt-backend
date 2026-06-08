import {
  BoardGradeSubjectTeachingSchedule,
  SchoolGradeSubjectTeachingSchedule,
} from '@/lib/types/dataModels';

/**
 * Repository interface for teaching schedule operations
 * Handles all database operations related to board-grade and school-level teaching schedules
 */
export interface TeachingScheduleRepository {
  // Board-level methods (Platform Teacher)
  getTeachingSchedulesBySubject(
    subjectId: string,
    academicYearId: string
  ): Promise<BoardGradeSubjectTeachingSchedule[]>;
  getTeachingScheduleByTopic(
    topicId: string,
    subjectId: string,
    academicYearId: string
  ): Promise<BoardGradeSubjectTeachingSchedule | null>;
  createTeachingSchedule(
    data: Partial<BoardGradeSubjectTeachingSchedule>
  ): Promise<BoardGradeSubjectTeachingSchedule>;
  createTeachingSchedulesBulk(
    schedules: Partial<BoardGradeSubjectTeachingSchedule>[]
  ): Promise<BoardGradeSubjectTeachingSchedule[]>;
  updateTeachingSchedule(
    id: string,
    data: Partial<BoardGradeSubjectTeachingSchedule>
  ): Promise<BoardGradeSubjectTeachingSchedule>;
  deleteTeachingSchedule(id: string): Promise<void>;
  deleteTeachingSchedulesBySubject(
    subjectId: string,
    academicYearId: string
  ): Promise<void>;

  // School-level methods (School Teacher)
  getSchoolTeachingSchedulesBySubject(
    schoolSubjectId: string,
    academicYearId: string
  ): Promise<SchoolGradeSubjectTeachingSchedule[]>;
  getSchoolTeachingScheduleByTopic(
    topicId: string,
    schoolSubjectId: string,
    academicYearId: string
  ): Promise<SchoolGradeSubjectTeachingSchedule | null>;
  createSchoolTeachingSchedule(
    data: Partial<SchoolGradeSubjectTeachingSchedule>
  ): Promise<SchoolGradeSubjectTeachingSchedule>;
  createSchoolTeachingSchedulesBulk(
    schedules: Partial<SchoolGradeSubjectTeachingSchedule>[]
  ): Promise<SchoolGradeSubjectTeachingSchedule[]>;
  updateSchoolTeachingSchedule(
    id: string,
    data: Partial<SchoolGradeSubjectTeachingSchedule>
  ): Promise<SchoolGradeSubjectTeachingSchedule>;
  deleteSchoolTeachingSchedule(id: string): Promise<void>;
  deleteSchoolTeachingSchedulesBySubject(
    schoolSubjectId: string,
    academicYearId: string
  ): Promise<void>;

  // Fallback method
  getTeachingScheduleForSchoolSubject(
    schoolSubjectId: string,
    academicYearId: string
  ): Promise<{
    schedules: Array<BoardGradeSubjectTeachingSchedule | SchoolGradeSubjectTeachingSchedule>;
    source: 'school' | 'board';
  }>;
}
