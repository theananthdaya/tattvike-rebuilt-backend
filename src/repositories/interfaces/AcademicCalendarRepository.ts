import {
  BoardGradeExamSchedule,
  BoardGradeAcademicYear,
  BoardGradeAcademicYearHoliday,
} from '@/lib/types/dataModels';

/**
 * Repository interface for academic calendar operations
 * Handles all database operations related to board grade academic years, holidays, and exam schedules
 */
export interface AcademicCalendarRepository {
  // Academic Year methods
  getAcademicYearsByBoardGrade(boardGradeId: string): Promise<BoardGradeAcademicYear[]>;
  getAcademicYearById(id: string): Promise<BoardGradeAcademicYear | null>;
  createAcademicYear(data: Partial<BoardGradeAcademicYear>): Promise<BoardGradeAcademicYear>;
  updateAcademicYear(id: string, data: Partial<BoardGradeAcademicYear>): Promise<BoardGradeAcademicYear>;
  deleteAcademicYear(id: string): Promise<void>;
  copyAcademicYear(
    sourceId: string,
    targetBoardGradeId: string,
    newName: string
  ): Promise<BoardGradeAcademicYear>;

  // Holiday methods
  getHolidaysByAcademicYear(academicYearId: string): Promise<BoardGradeAcademicYearHoliday[]>;
  getHolidayById(id: string): Promise<BoardGradeAcademicYearHoliday | null>;
  createHoliday(data: Partial<BoardGradeAcademicYearHoliday>): Promise<BoardGradeAcademicYearHoliday>;
  updateHoliday(id: string, data: Partial<BoardGradeAcademicYearHoliday>): Promise<BoardGradeAcademicYearHoliday>;
  deleteHoliday(id: string): Promise<void>;

  // Exam Schedule methods
  getExamSchedulesByBoardGrade(boardGradeId: string): Promise<BoardGradeExamSchedule[]>;
  getExamSchedulesByAcademicYear(academicYearId: string): Promise<BoardGradeExamSchedule[]>;
  getExamScheduleById(id: string): Promise<BoardGradeExamSchedule | null>;
  createExamSchedule(data: Partial<BoardGradeExamSchedule>): Promise<BoardGradeExamSchedule>;
  updateExamSchedule(id: string, data: Partial<BoardGradeExamSchedule>): Promise<BoardGradeExamSchedule>;
  deleteExamSchedule(id: string): Promise<void>;
}

