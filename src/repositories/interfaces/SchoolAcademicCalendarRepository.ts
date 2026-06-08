import {
  SchoolGradeAcademicYear,
  SchoolGradeAcademicYearHoliday,
  BoardGradeAcademicYear,
  BoardGradeAcademicYearHoliday,
  BoardGradeExamSchedule,
  SchoolGradeExamSchedule,
} from '@/lib/types/dataModels';

/**
 * Repository interface for school-level academic calendar operations
 * Handles all database operations related to school academic years, holidays, and exam schedules
 */
export interface SchoolAcademicCalendarRepository {
  // Academic Year methods
  getAcademicYearsBySchoolGrade(schoolGradeId: string): Promise<SchoolGradeAcademicYear[]>;
  getAcademicYearById(id: string): Promise<SchoolGradeAcademicYear | null>;
  getAcademicYearForSchoolGrade(
    schoolGradeId: string,
    academicYearName?: string
  ): Promise<SchoolGradeAcademicYear | null>;
  createAcademicYear(data: Partial<SchoolGradeAcademicYear>): Promise<SchoolGradeAcademicYear>;
  updateAcademicYear(
    id: string,
    data: Partial<SchoolGradeAcademicYear>
  ): Promise<SchoolGradeAcademicYear>;
  deleteAcademicYear(id: string): Promise<void>;
  overrideFromBoard(
    boardAcademicYearId: string,
    schoolGradeId: string
  ): Promise<SchoolGradeAcademicYear>;

  // Holiday methods
  getHolidaysByAcademicYear(
    academicYearId: string,
    isSchoolLevel: boolean
  ): Promise<Array<BoardGradeAcademicYearHoliday | SchoolGradeAcademicYearHoliday>>;
  getHolidayById(id: string, isSchoolLevel: boolean): Promise<BoardGradeAcademicYearHoliday | SchoolGradeAcademicYearHoliday | null>;
  createHoliday(
    data: Partial<SchoolGradeAcademicYearHoliday>
  ): Promise<SchoolGradeAcademicYearHoliday>;
  updateHoliday(
    id: string,
    data: Partial<SchoolGradeAcademicYearHoliday>
  ): Promise<SchoolGradeAcademicYearHoliday>;
  deleteHoliday(id: string): Promise<void>;

  // Exam Schedule methods
  getExamSchedulesByAcademicYear(
    academicYearId: string,
    isSchoolLevel: boolean
  ): Promise<Array<BoardGradeExamSchedule | SchoolGradeExamSchedule>>;
  getExamScheduleById(
    id: string,
    isSchoolLevel: boolean
  ): Promise<BoardGradeExamSchedule | SchoolGradeExamSchedule | null>;
  createExamSchedule(
    data: Partial<SchoolGradeExamSchedule>
  ): Promise<SchoolGradeExamSchedule>;
  updateExamSchedule(
    id: string,
    data: Partial<SchoolGradeExamSchedule>
  ): Promise<SchoolGradeExamSchedule>;
  deleteExamSchedule(id: string): Promise<void>;
}
