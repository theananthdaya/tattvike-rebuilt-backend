import { academicCalendarRepository } from '@/repositories/implementations/AcademicCalendarRepositoryImpl';
import { schoolAcademicCalendarRepository } from '@/repositories/implementations/SchoolAcademicCalendarRepositoryImpl';
import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import {
  BoardGradeExamSchedule,
  BoardGradeAcademicYear,
  BoardGradeAcademicYearHoliday,
  SchoolGradeAcademicYear,
  SchoolGradeAcademicYearHoliday,
  SchoolGradeExamSchedule,
} from '@/lib/types/dataModels';
import {
  UIAcademicCalendarSchedule,
  UIAcademicCalendarCreateRequest,
  UIAcademicCalendarUpdateRequest,
  UIAcademicYear,
  UIAcademicYearCreateRequest,
  UIAcademicYearUpdateRequest,
  UIHoliday,
  UIHolidayCreateRequest,
  UIHolidayUpdateRequest,
} from '@/lib/types/uiModels';

/**
 * Service for managing academic calendar templates
 * Provides business logic for academic years, holidays, and exam schedule CRUD operations
 */

// Academic Year methods
/**
 * Get all academic years for a board grade with board information
 */
export async function getAcademicYearsByBoardGrade(boardGradeId: string): Promise<UIAcademicYear[]> {
  try {
    const [academicYears, boardGrade] = await Promise.all([
      academicCalendarRepository.getAcademicYearsByBoardGrade(boardGradeId),
      boardRepository.getBoardGradeById(boardGradeId),
    ]);

    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    // Map to UI model
    return academicYears.map((year) => ({
      id: year.id,
      boardGradeId: year.board_grade_id,
      boardId: board.id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      name: year.name,
      startDate: year.start_date,
      endDate: year.end_date,
      createdAt: year.created_at,
      updatedAt: year.updated_at,
    }));
  } catch (error) {
    console.error('[academicCalendarService] Error getting academic years:', error);
    throw error;
  }
}

/**
 * Get academic year by ID
 */
export async function getAcademicYearById(id: string): Promise<UIAcademicYear | null> {
  try {
    const academicYear = await academicCalendarRepository.getAcademicYearById(id);
    if (!academicYear) return null;

    const boardGrade = await boardRepository.getBoardGradeById(academicYear.board_grade_id);
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    return {
      id: academicYear.id,
      boardGradeId: academicYear.board_grade_id,
      boardId: board.id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      name: academicYear.name,
      startDate: academicYear.start_date,
      endDate: academicYear.end_date,
      createdAt: academicYear.created_at,
      updatedAt: academicYear.updated_at,
    };
  } catch (error) {
    console.error('[academicCalendarService] Error getting academic year:', error);
    throw error;
  }
}

/**
 * Create a new academic year
 */
export async function createAcademicYear(request: UIAcademicYearCreateRequest): Promise<UIAcademicYear> {
  try {
    // Validate request
    if (!request.boardGradeId.trim()) {
      throw new Error('Board grade is required');
    }

    if (!request.name.trim()) {
      throw new Error('Academic year name is required');
    }

    if (!request.startDate) {
      throw new Error('Start date is required');
    }

    if (!request.endDate) {
      throw new Error('End date is required');
    }

    // Validate dates
    const startDate = new Date(request.startDate);
    const endDate = new Date(request.endDate);

    if (isNaN(startDate.getTime())) {
      throw new Error('Invalid start date');
    }

    if (isNaN(endDate.getTime())) {
      throw new Error('Invalid end date');
    }

    if (startDate >= endDate) {
      throw new Error('End date must be after start date');
    }

    // Validate academic year duration (reasonable range: 6-18 months)
    const monthsDiff = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
    if (monthsDiff < 6 || monthsDiff > 18) {
      throw new Error('Academic year should be between 6 and 18 months');
    }

    // Check for existing academic year with same name for board-grade
    const existingYears = await academicCalendarRepository.getAcademicYearsByBoardGrade(request.boardGradeId);
    if (existingYears.some((year) => year.name === request.name)) {
      throw new Error(`Academic year "${request.name}" already exists for this board-grade`);
    }

    // Create academic year
    const academicYear = await academicCalendarRepository.createAcademicYear({
      board_grade_id: request.boardGradeId,
      name: request.name,
      start_date: request.startDate,
      end_date: request.endDate,
    });

    // Get board information for UI model
    const boardGrade = await boardRepository.getBoardGradeById(request.boardGradeId);
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    // Map to UI model
    return {
      id: academicYear.id,
      boardGradeId: academicYear.board_grade_id,
      boardId: board.id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      name: academicYear.name,
      startDate: academicYear.start_date,
      endDate: academicYear.end_date,
      createdAt: academicYear.created_at,
      updatedAt: academicYear.updated_at,
    };
  } catch (error) {
    console.error('[academicCalendarService] Error creating academic year:', error);
    throw error;
  }
}

/**
 * Update an existing academic year
 */
export async function updateAcademicYear(
  id: string,
  request: UIAcademicYearUpdateRequest
): Promise<UIAcademicYear> {
  try {
    // Validate request
    if (request.name && !request.name.trim()) {
      throw new Error('Academic year name cannot be empty');
    }

    if (request.startDate && request.endDate) {
      const startDate = new Date(request.startDate);
      const endDate = new Date(request.endDate);

      if (isNaN(startDate.getTime())) {
        throw new Error('Invalid start date');
      }

      if (isNaN(endDate.getTime())) {
        throw new Error('Invalid end date');
      }

      if (startDate >= endDate) {
        throw new Error('End date must be after start date');
      }
    }

    // Update academic year
    const updateData: Partial<BoardGradeAcademicYear> = {};
    if (request.name) updateData.name = request.name;
    if (request.startDate) updateData.start_date = request.startDate;
    if (request.endDate) updateData.end_date = request.endDate;

    const academicYear = await academicCalendarRepository.updateAcademicYear(id, updateData);

    // Get board information for UI model
    const boardGrade = await boardRepository.getBoardGradeById(academicYear.board_grade_id);
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    // Map to UI model
    return {
      id: academicYear.id,
      boardGradeId: academicYear.board_grade_id,
      boardId: board.id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      name: academicYear.name,
      startDate: academicYear.start_date,
      endDate: academicYear.end_date,
      createdAt: academicYear.created_at,
      updatedAt: academicYear.updated_at,
    };
  } catch (error) {
    console.error('[academicCalendarService] Error updating academic year:', error);
    throw error;
  }
}

/**
 * Delete an academic year
 */
export async function deleteAcademicYear(id: string): Promise<void> {
  try {
    await academicCalendarRepository.deleteAcademicYear(id);
  } catch (error) {
    console.error('[academicCalendarService] Error deleting academic year:', error);
    throw error;
  }
}

/**
 * Copy an academic year to a new board-grade
 * Copies academic year, exam schedules, and holidays
 */
export async function copyAcademicYear(
  sourceId: string,
  targetBoardGradeId: string,
  newName: string
): Promise<UIAcademicYear> {
  try {
    // Validate source academic year exists
    const sourceYear = await academicCalendarRepository.getAcademicYearById(sourceId);
    if (!sourceYear) {
      throw new Error('Source academic year not found');
    }

    // Validate target board-grade exists
    const boardGrade = await boardRepository.getBoardGradeById(targetBoardGradeId);
    if (!boardGrade) {
      throw new Error('Target board-grade not found');
    }

    // Validate new name is unique for target board-grade
    const existingYears = await academicCalendarRepository.getAcademicYearsByBoardGrade(targetBoardGradeId);
    if (existingYears.some((year) => year.name === newName)) {
      throw new Error(`Academic year "${newName}" already exists for this board-grade`);
    }

    // Copy academic year
    const newAcademicYear = await academicCalendarRepository.copyAcademicYear(
      sourceId,
      targetBoardGradeId,
      newName
    );

    // Get board information for UI model
    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    return {
      id: newAcademicYear.id,
      boardGradeId: newAcademicYear.board_grade_id,
      boardId: board.id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      name: newAcademicYear.name,
      startDate: newAcademicYear.start_date,
      endDate: newAcademicYear.end_date,
      createdAt: newAcademicYear.created_at,
      updatedAt: newAcademicYear.updated_at,
    };
  } catch (error) {
    console.error('[academicCalendarService] Error copying academic year:', error);
    throw error;
  }
}

// Holiday methods
/**
 * Get all holidays for an academic year
 */
export async function getHolidaysByAcademicYear(academicYearId: string): Promise<UIHoliday[]> {
  try {
    const holidays = await academicCalendarRepository.getHolidaysByAcademicYear(academicYearId);
    return holidays.map((holiday) => ({
      id: holiday.id,
      academicYearId: holiday.board_grade_academic_year_id,
      name: holiday.name,
      startDate: holiday.start_date,
      endDate: holiday.end_date,
      createdAt: holiday.created_at,
      updatedAt: holiday.updated_at,
    }));
  } catch (error) {
    console.error('[academicCalendarService] Error getting holidays:', error);
    throw error;
  }
}

/**
 * Create a new holiday
 */
export async function createHoliday(request: UIHolidayCreateRequest): Promise<UIHoliday> {
  try {
    // Validate request
    if (!request.academicYearId.trim()) {
      throw new Error('Academic year is required');
    }

    if (!request.name.trim()) {
      throw new Error('Holiday name is required');
    }

    if (!request.startDate) {
      throw new Error('Start date is required');
    }

    if (!request.endDate) {
      throw new Error('End date is required');
    }

    // Validate dates
    const startDate = new Date(request.startDate);
    const endDate = new Date(request.endDate);

    if (isNaN(startDate.getTime())) {
      throw new Error('Invalid start date');
    }

    if (isNaN(endDate.getTime())) {
      throw new Error('Invalid end date');
    }

    if (startDate > endDate) {
      throw new Error('End date must be on or after start date');
    }

    // Verify academic year exists
    const academicYear = await academicCalendarRepository.getAcademicYearById(request.academicYearId);
    if (!academicYear) {
      throw new Error('Academic year not found');
    }

    // Validate holiday dates are within academic year
    const academicYearStart = new Date(academicYear.start_date);
    const academicYearEnd = new Date(academicYear.end_date);

    if (startDate < academicYearStart || endDate > academicYearEnd) {
      throw new Error('Holiday dates must fall within the academic year');
    }

    // Create holiday
    const holiday = await academicCalendarRepository.createHoliday({
      board_grade_academic_year_id: request.academicYearId,
      name: request.name,
      start_date: request.startDate,
      end_date: request.endDate,
    });

    // Map to UI model
    return {
      id: holiday.id,
      academicYearId: holiday.board_grade_academic_year_id,
      name: holiday.name,
      startDate: holiday.start_date,
      endDate: holiday.end_date,
      createdAt: holiday.created_at,
      updatedAt: holiday.updated_at,
    };
  } catch (error) {
    console.error('[academicCalendarService] Error creating holiday:', error);
    throw error;
  }
}

/**
 * Update an existing holiday
 */
export async function updateHoliday(
  id: string,
  request: UIHolidayUpdateRequest
): Promise<UIHoliday> {
  try {
    // Validate request
    if (request.name && !request.name.trim()) {
      throw new Error('Holiday name cannot be empty');
    }

    if (request.startDate && request.endDate) {
      const startDate = new Date(request.startDate);
      const endDate = new Date(request.endDate);

      if (isNaN(startDate.getTime())) {
        throw new Error('Invalid start date');
      }

      if (isNaN(endDate.getTime())) {
        throw new Error('Invalid end date');
      }

      if (startDate > endDate) {
        throw new Error('End date must be on or after start date');
      }
    }

    // Update holiday
    const updateData: Partial<BoardGradeAcademicYearHoliday> = {};
    if (request.name) updateData.name = request.name;
    if (request.startDate) updateData.start_date = request.startDate;
    if (request.endDate) updateData.end_date = request.endDate;

    const holiday = await academicCalendarRepository.updateHoliday(id, updateData);

    // Map to UI model
    return {
      id: holiday.id,
      academicYearId: holiday.board_grade_academic_year_id,
      name: holiday.name,
      startDate: holiday.start_date,
      endDate: holiday.end_date,
      createdAt: holiday.created_at,
      updatedAt: holiday.updated_at,
    };
  } catch (error) {
    console.error('[academicCalendarService] Error updating holiday:', error);
    throw error;
  }
}

/**
 * Delete a holiday
 */
export async function deleteHoliday(id: string): Promise<void> {
  try {
    await academicCalendarRepository.deleteHoliday(id);
  } catch (error) {
    console.error('[academicCalendarService] Error deleting holiday:', error);
    throw error;
  }
}

// Exam Schedule methods

/**
 * Get exam schedules by academic year
 */
export async function getExamSchedulesByAcademicYear(academicYearId: string): Promise<UIAcademicCalendarSchedule[]> {
  try {
    const schedules = await academicCalendarRepository.getExamSchedulesByAcademicYear(academicYearId);
    
    if (schedules.length === 0) {
      return [];
    }

    // Get board-grade information for first schedule (all should have same board_grade_id)
    const boardGrade = await boardRepository.getBoardGradeById(schedules[0].board_grade_id || '');
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    return schedules.map(schedule => ({
      id: schedule.id,
      boardGradeId: schedule.board_grade_id || '',
      academicYearId: schedule.academic_year_id || null,
      boardId: board.id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      examName: schedule.exam_name,
      startDate: schedule.start_date,
      endDate: schedule.end_date,
      createdAt: schedule.created_at,
      updatedAt: schedule.updated_at
    }));
  } catch (error) {
    console.error('[academicCalendarService] Error getting exam schedules by academic year:', error);
    throw error;
  }
}

/**
 * Get all exam schedules for a board grade with board information
 */
export async function getExamSchedulesByBoardGrade(boardGradeId: string): Promise<UIAcademicCalendarSchedule[]> {
  try {
    const [schedules, boardGrade] = await Promise.all([
      academicCalendarRepository.getExamSchedulesByBoardGrade(boardGradeId),
      boardRepository.getBoardGradeById(boardGradeId)
    ]);

    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    // Map to UI model
    return schedules.map(schedule => ({
      id: schedule.id,
      boardGradeId: schedule.board_grade_id || '',
      academicYearId: schedule.academic_year_id || null,
      boardId: board.id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      examName: schedule.exam_name,
      startDate: schedule.start_date,
      endDate: schedule.end_date,
      createdAt: schedule.created_at,
      updatedAt: schedule.updated_at
    }));
  } catch (error) {
    console.error('[academicCalendarService] Error getting exam schedules:', error);
    throw error;
  }
}

/**
 * Get exam schedule by ID
 */
export async function getExamScheduleById(id: string): Promise<UIAcademicCalendarSchedule | null> {
  try {
    const schedule = await academicCalendarRepository.getExamScheduleById(id);
    if (!schedule) return null;

    const boardGrade = await boardRepository.getBoardGradeById(schedule.board_grade_id || '');
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    return {
      id: schedule.id,
      boardGradeId: schedule.board_grade_id || '',
      boardId: board.id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      examName: schedule.exam_name,
      startDate: schedule.start_date,
      endDate: schedule.end_date,
      createdAt: schedule.created_at,
      updatedAt: schedule.updated_at
    };
  } catch (error) {
    console.error('[academicCalendarService] Error getting exam schedule:', error);
    throw error;
  }
}

/**
 * Create a new exam schedule
 */
export async function createExamSchedule(request: UIAcademicCalendarCreateRequest): Promise<UIAcademicCalendarSchedule> {
  try {
    // Validate request
    if (!request.boardGradeId.trim()) {
      throw new Error('Board grade is required');
    }

    if (!request.examName.trim()) {
      throw new Error('Exam name is required');
    }

    if (!request.startDate) {
      throw new Error('Start date is required');
    }

    if (!request.endDate) {
      throw new Error('End date is required');
    }

    // Validate dates
    const startDate = new Date(request.startDate);
    const endDate = new Date(request.endDate);

    if (isNaN(startDate.getTime())) {
      throw new Error('Invalid start date');
    }

    if (isNaN(endDate.getTime())) {
      throw new Error('Invalid end date');
    }

    if (startDate > endDate) {
      throw new Error('Start date must be before end date');
    }

    // Create exam schedule
    const schedule = await academicCalendarRepository.createExamSchedule({
      board_grade_id: request.boardGradeId,
      academic_year_id: request.academicYearId || null,
      exam_name: request.examName,
      start_date: request.startDate,
      end_date: request.endDate
    });

    // Get board information for UI model
    const boardGrade = await boardRepository.getBoardGradeById(request.boardGradeId);
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    // Map to UI model
    return {
      id: schedule.id,
      boardGradeId: schedule.board_grade_id || '',
      academicYearId: schedule.academic_year_id || null,
      boardId: board.id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      examName: schedule.exam_name,
      startDate: schedule.start_date,
      endDate: schedule.end_date,
      createdAt: schedule.created_at,
      updatedAt: schedule.updated_at
    };
  } catch (error) {
    console.error('[academicCalendarService] Error creating exam schedule:', error);
    throw error;
  }
}

/**
 * Update an existing exam schedule
 */
export async function updateExamSchedule(
  id: string, 
  request: UIAcademicCalendarUpdateRequest
): Promise<UIAcademicCalendarSchedule> {
  try {
    // Validate request
    if (request.examName && !request.examName.trim()) {
      throw new Error('Exam name cannot be empty');
    }

    if (request.startDate && request.endDate) {
      const startDate = new Date(request.startDate);
      const endDate = new Date(request.endDate);

      if (isNaN(startDate.getTime())) {
        throw new Error('Invalid start date');
      }

      if (isNaN(endDate.getTime())) {
        throw new Error('Invalid end date');
      }

      if (startDate > endDate) {
        throw new Error('Start date must be before end date');
      }
    }

    // Update exam schedule
    const updateData: Partial<BoardGradeExamSchedule> = {};
    if (request.examName) updateData.exam_name = request.examName;
    if (request.startDate) updateData.start_date = request.startDate;
    if (request.endDate) updateData.end_date = request.endDate;

    const schedule = await academicCalendarRepository.updateExamSchedule(id, updateData);

    // Get board information for UI model
    const boardGrade = await boardRepository.getBoardGradeById(schedule.board_grade_id || '');
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    // Map to UI model
    return {
      id: schedule.id,
      boardGradeId: schedule.board_grade_id || '',
      academicYearId: schedule.academic_year_id || null,
      boardId: board.id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      examName: schedule.exam_name,
      startDate: schedule.start_date,
      endDate: schedule.end_date,
      createdAt: schedule.created_at,
      updatedAt: schedule.updated_at
    };
  } catch (error) {
    console.error('[academicCalendarService] Error updating exam schedule:', error);
    throw error;
  }
}

/**
 * Delete an exam schedule
 */
export async function deleteExamSchedule(id: string): Promise<void> {
  try {
    await academicCalendarRepository.deleteExamSchedule(id);
  } catch (error) {
    console.error('[academicCalendarService] Error deleting exam schedule:', error);
    throw error;
  }
}

// School-level methods (School Admin)

/**
 * Override board-grade academic calendar for school
 * Creates copy of academic year, exam schedules, and holidays in school tables
 */
export async function overrideAcademicCalendarForSchool(
  boardAcademicYearId: string,
  schoolGradeId: string
): Promise<UIAcademicYear> {
  try {
    // Validate board academic year exists
    const boardYear = await academicCalendarRepository.getAcademicYearById(boardAcademicYearId);
    if (!boardYear) {
      throw new Error('Board academic year not found');
    }

    // Validate school grade exists
    const schoolGrade = await schoolRepository.getSchoolGradeById(schoolGradeId);
    if (!schoolGrade) {
      throw new Error('School grade not found');
    }

    // Check if override already exists
    const existingSchoolYears = await schoolAcademicCalendarRepository.getAcademicYearsBySchoolGrade(schoolGradeId);
    if (existingSchoolYears.length > 0) {
      throw new Error('School override already exists. Please edit the existing override or revert to board template first.');
    }

    // Create override
    const schoolYear = await schoolAcademicCalendarRepository.overrideFromBoard(
      boardAcademicYearId,
      schoolGradeId
    );

    // Get board information for UI model
    const boardGrade = await boardRepository.getBoardGradeById(schoolGrade.board_grade_id || '');
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    return {
      id: schoolYear.id,
      boardGradeId: schoolGrade.board_grade_id || '',
      boardId: board.id,
      boardTitle: board.title,
      grade: schoolGrade.grade,
      name: schoolYear.name,
      startDate: schoolYear.start_date,
      endDate: schoolYear.end_date,
      createdAt: schoolYear.created_at,
      updatedAt: schoolYear.updated_at,
      source: 'school',
    };
  } catch (error) {
    console.error('[academicCalendarService] Error overriding academic calendar for school:', error);
    throw error;
  }
}

/**
 * Get academic calendar for school (checks school tables first, falls back to board)
 */
export async function getAcademicCalendarForSchool(
  schoolGradeId: string,
  academicYearName?: string
): Promise<UIAcademicYear | null> {
  try {
    // Check school tables first
    const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearForSchoolGrade(
      schoolGradeId,
      academicYearName
    );

    if (schoolYear) {
      // Get board information
      const schoolGrade = await schoolRepository.getSchoolGradeById(schoolGradeId);
      if (!schoolGrade) {
        throw new Error('School grade not found');
      }

      const boardGrade = await boardRepository.getBoardGradeById(schoolGrade.board_grade_id || '');
      if (!boardGrade) {
        throw new Error('Board grade not found');
      }

      const board = await boardRepository.getBoardById(boardGrade.board_id);
      if (!board) {
        throw new Error('Board not found');
      }

      return {
        id: schoolYear.id,
        boardGradeId: schoolGrade.board_grade_id || '',
        boardId: board.id,
        boardTitle: board.title,
        grade: schoolGrade.grade,
        name: schoolYear.name,
        startDate: schoolYear.start_date,
        endDate: schoolYear.end_date,
        createdAt: schoolYear.created_at,
        updatedAt: schoolYear.updated_at,
        source: 'school',
      };
    }

    // Fallback to board tables
    const schoolGrade = await schoolRepository.getSchoolGradeById(schoolGradeId);
    if (!schoolGrade || !schoolGrade.board_grade_id) {
      return null;
    }

    const boardYears = await academicCalendarRepository.getAcademicYearsByBoardGrade(
      schoolGrade.board_grade_id
    );

    if (academicYearName) {
      const boardYear = boardYears.find((y) => y.name === academicYearName);
      if (!boardYear) return null;

      const boardGrade = await boardRepository.getBoardGradeById(schoolGrade.board_grade_id);
      if (!boardGrade) {
        throw new Error('Board grade not found');
      }

      const board = await boardRepository.getBoardById(boardGrade.board_id);
      if (!board) {
        throw new Error('Board not found');
      }

      return {
        id: boardYear.id,
        boardGradeId: boardYear.board_grade_id,
        boardId: board.id,
        boardTitle: board.title,
        grade: boardGrade.grade,
        name: boardYear.name,
        startDate: boardYear.start_date,
        endDate: boardYear.end_date,
        createdAt: boardYear.created_at,
        updatedAt: boardYear.updated_at,
        source: 'board',
      };
    }

    // Return first board year if no name specified
    if (boardYears.length === 0) return null;

    const boardYear = boardYears[0];
    const boardGrade = await boardRepository.getBoardGradeById(schoolGrade.board_grade_id);
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    return {
      id: boardYear.id,
      boardGradeId: boardYear.board_grade_id,
      boardId: board.id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      name: boardYear.name,
      startDate: boardYear.start_date,
      endDate: boardYear.end_date,
      createdAt: boardYear.created_at,
      updatedAt: boardYear.updated_at,
      source: 'board',
    };
  } catch (error) {
    console.error('[academicCalendarService] Error getting academic calendar for school:', error);
    throw error;
  }
}

/**
 * Get holidays for school (checks school tables first, falls back to board)
 */
export async function getHolidaysForSchool(
  schoolGradeId: string,
  academicYearId: string
): Promise<Array<UIHoliday>> {
  try {
    // Check if school has overridden academic calendar
    const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearForSchoolGrade(
      schoolGradeId
    );

    if (schoolYear) {
      // Use school-level holidays
      const holidays = await schoolAcademicCalendarRepository.getHolidaysByAcademicYear(
        schoolYear.id,
        true
      );
      return holidays.map((h) => ({
        id: h.id,
        academicYearId: 'school_grade_academic_year_id' in h ? h.school_grade_academic_year_id : h.board_grade_academic_year_id,
        name: h.name,
        startDate: h.start_date,
        endDate: h.end_date,
        createdAt: h.created_at,
        updatedAt: h.updated_at,
        source: 'school' as const,
      }));
    }

    // Fallback to board-level holidays
    const boardHolidays = await academicCalendarRepository.getHolidaysByAcademicYear(academicYearId);
    return boardHolidays.map((h) => ({
      id: h.id,
      academicYearId: h.board_grade_academic_year_id,
      name: h.name,
      startDate: h.start_date,
      endDate: h.end_date,
      createdAt: h.created_at,
      updatedAt: h.updated_at,
      source: 'board' as const,
    }));
  } catch (error) {
    console.error('[academicCalendarService] Error getting holidays for school:', error);
    throw error;
  }
}

/**
 * Get exam schedules for school (checks school tables first, falls back to board)
 */
export async function getExamSchedulesForSchool(
  schoolGradeId: string,
  academicYearId: string
): Promise<Array<UIAcademicCalendarSchedule>> {
  try {
    // Check if school has overridden academic calendar
    const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearForSchoolGrade(
      schoolGradeId
    );

    if (schoolYear) {
      // Use school-level exam schedules
      const exams = await schoolAcademicCalendarRepository.getExamSchedulesByAcademicYear(
        schoolYear.id,
        true
      );
      
      // Get board/grade information for UI model
      const schoolGrade = await schoolRepository.getSchoolGradeById(schoolGradeId);
      if (!schoolGrade) {
        throw new Error('School grade not found');
      }

      const boardGrade = await boardRepository.getBoardGradeById(schoolGrade.board_grade_id || '');
      if (!boardGrade) {
        throw new Error('Board grade not found');
      }

      const board = await boardRepository.getBoardById(boardGrade.board_id);
      if (!board) {
        throw new Error('Board not found');
      }

      return exams.map((exam) => ({
        id: exam.id,
        boardGradeId: schoolGrade.board_grade_id || '',
        boardId: board.id,
        boardTitle: board.title,
        grade: schoolGrade.grade,
        examName: exam.exam_name,
        startDate: exam.start_date,
        endDate: exam.end_date,
        createdAt: exam.created_at,
        updatedAt: exam.updated_at,
        source: 'school' as const,
      }));
    }

    // Fallback to board-level exam schedules
    const boardExams = await academicCalendarRepository.getExamSchedulesByAcademicYear(academicYearId);
    
    // Get board/grade information
    const schoolGrade = await schoolRepository.getSchoolGradeById(schoolGradeId);
    if (!schoolGrade) {
      throw new Error('School grade not found');
    }

    const boardGrade = await boardRepository.getBoardGradeById(schoolGrade.board_grade_id || '');
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    return boardExams.map((exam) => ({
      id: exam.id,
      boardGradeId: exam.board_grade_id || '',
      boardId: board.id,
      boardTitle: board.title,
      grade: boardGrade.grade,
      examName: exam.exam_name,
      startDate: exam.start_date,
      endDate: exam.end_date,
      createdAt: exam.created_at,
      updatedAt: exam.updated_at,
      source: 'board' as const,
    }));
  } catch (error) {
    console.error('[academicCalendarService] Error getting exam schedules for school:', error);
    throw error;
  }
}

/**
 * Revert to board-level academic calendar (deletes school override)
 */
export async function revertToBoardAcademicCalendar(
  schoolGradeId: string,
  academicYearId: string
): Promise<void> {
  try {
    // Get school academic year to verify it exists
    const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearById(academicYearId);
    if (!schoolYear || schoolYear.school_grade_id !== schoolGradeId) {
      throw new Error('School academic year not found');
    }

    // Delete all school-level holidays
    const holidays = await schoolAcademicCalendarRepository.getHolidaysByAcademicYear(
      academicYearId,
      true
    );
    for (const holiday of holidays) {
      if ('school_grade_academic_year_id' in holiday) {
        await schoolAcademicCalendarRepository.deleteHoliday(holiday.id);
      }
    }

    // Delete all school-level exam schedules
    const exams = await schoolAcademicCalendarRepository.getExamSchedulesByAcademicYear(
      academicYearId,
      true
    );
    for (const exam of exams) {
      if ('school_grade_id' in exam) {
        await schoolAcademicCalendarRepository.deleteExamSchedule(exam.id);
      }
    }

    // Delete school academic year
    await schoolAcademicCalendarRepository.deleteAcademicYear(academicYearId);
  } catch (error) {
    console.error('[academicCalendarService] Error reverting to board academic calendar:', error);
    throw error;
  }
}

/**
 * Update school academic year
 */
export async function updateSchoolAcademicYear(
  schoolGradeId: string,
  academicYearId: string,
  request: UIAcademicYearUpdateRequest
): Promise<UIAcademicYear> {
  try {
    // Validate school academic year exists
    const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearById(academicYearId);
    if (!schoolYear || schoolYear.school_grade_id !== schoolGradeId) {
      throw new Error('School academic year not found');
    }

    // Validate dates if provided
    if (request.startDate && request.endDate) {
      const startDate = new Date(request.startDate);
      const endDate = new Date(request.endDate);

      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        throw new Error('Invalid date format');
      }

      if (startDate >= endDate) {
        throw new Error('End date must be after start date');
      }

      // Validate academic year duration (reasonable range: 6-18 months)
      const monthsDiff = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
      if (monthsDiff < 6 || monthsDiff > 18) {
        throw new Error('Academic year should be between 6 and 18 months');
      }
    }

    // Update academic year
    const updatedYear = await schoolAcademicCalendarRepository.updateAcademicYear(academicYearId, {
      name: request.name,
      start_date: request.startDate,
      end_date: request.endDate,
    });

    // Get board information for UI model
    const schoolGrade = await schoolRepository.getSchoolGradeById(schoolGradeId);
    if (!schoolGrade) {
      throw new Error('School grade not found');
    }

    const boardGrade = await boardRepository.getBoardGradeById(schoolGrade.board_grade_id || '');
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    return {
      id: updatedYear.id,
      boardGradeId: schoolGrade.board_grade_id || '',
      boardId: board.id,
      boardTitle: board.title,
      grade: schoolGrade.grade,
      name: updatedYear.name,
      startDate: updatedYear.start_date,
      endDate: updatedYear.end_date,
      createdAt: updatedYear.created_at,
      updatedAt: updatedYear.updated_at,
      source: 'school',
    };
  } catch (error) {
    console.error('[academicCalendarService] Error updating school academic year:', error);
    throw error;
  }
}

/**
 * Create school exam schedule
 */
export async function createSchoolExamSchedule(
  schoolGradeId: string,
  academicYearId: string,
  request: UIAcademicCalendarCreateRequest
): Promise<UIAcademicCalendarSchedule> {
  try {
    // Validate school academic year exists
    const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearById(academicYearId);
    if (!schoolYear || schoolYear.school_grade_id !== schoolGradeId) {
      throw new Error('School academic year not found');
    }

    // Validate dates
    const startDate = new Date(request.startDate);
    const endDate = new Date(request.endDate);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      throw new Error('Invalid date format');
    }

    if (startDate >= endDate) {
      throw new Error('End date must be after start date');
    }

    // Validate dates are within academic year
    const yearStart = new Date(schoolYear.start_date);
    const yearEnd = new Date(schoolYear.end_date);
    if (startDate < yearStart || endDate > yearEnd) {
      throw new Error('Exam dates must fall within the school academic year');
    }

    // Check for overlapping exams
    const existingExams = await schoolAcademicCalendarRepository.getExamSchedulesByAcademicYear(
      academicYearId,
      true
    );
    const overlapping = existingExams.filter((exam) => {
      const examStart = new Date(exam.start_date);
      const examEnd = new Date(exam.end_date);
      return (
        (startDate <= examEnd && endDate >= examStart) ||
        (examStart <= endDate && examEnd >= startDate)
      );
    });

    if (overlapping.length > 0) {
      throw new Error('Exam periods cannot overlap');
    }

    // Create exam schedule
    const exam = await schoolAcademicCalendarRepository.createExamSchedule({
      school_grade_id: schoolGradeId,
      school_grade_academic_year_id: academicYearId,
      exam_name: request.examName,
      start_date: request.startDate,
      end_date: request.endDate,
    });

    // Get board information for UI model
    const schoolGrade = await schoolRepository.getSchoolGradeById(schoolGradeId);
    if (!schoolGrade) {
      throw new Error('School grade not found');
    }

    const boardGrade = await boardRepository.getBoardGradeById(schoolGrade.board_grade_id || '');
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    return {
      id: exam.id,
      boardGradeId: schoolGrade.board_grade_id || '',
      academicYearId: academicYearId,
      boardId: board.id,
      boardTitle: board.title,
      grade: schoolGrade.grade,
      examName: exam.exam_name,
      startDate: exam.start_date,
      endDate: exam.end_date,
      createdAt: exam.created_at || new Date().toISOString(),
      updatedAt: exam.updated_at || new Date().toISOString(),
      source: 'school',
    };
  } catch (error) {
    console.error('[academicCalendarService] Error creating school exam schedule:', error);
    throw error;
  }
}

/**
 * Update school exam schedule
 */
export async function updateSchoolExamSchedule(
  id: string,
  request: UIAcademicCalendarUpdateRequest
): Promise<UIAcademicCalendarSchedule> {
  try {
    // Get existing exam schedule
    const existingExam = await schoolAcademicCalendarRepository.getExamScheduleById(id, true);
    if (!existingExam || !('school_grade_id' in existingExam)) {
      throw new Error('School exam schedule not found');
    }

    // Validate dates if provided
    if (request.startDate && request.endDate) {
      const startDate = new Date(request.startDate);
      const endDate = new Date(request.endDate);

      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        throw new Error('Invalid date format');
      }

      if (startDate >= endDate) {
        throw new Error('End date must be after start date');
      }

      // Get school academic year to validate dates
      const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearById(
        existingExam.school_grade_academic_year_id || ''
      );
      if (schoolYear) {
        const yearStart = new Date(schoolYear.start_date);
        const yearEnd = new Date(schoolYear.end_date);
        if (startDate < yearStart || endDate > yearEnd) {
          throw new Error('Exam dates must fall within the school academic year');
        }
      }

      // Check for overlapping exams (excluding current exam)
      const existingExams = await schoolAcademicCalendarRepository.getExamSchedulesByAcademicYear(
        existingExam.school_grade_academic_year_id || '',
        true
      );
      const overlapping = existingExams.filter((exam) => {
        if (exam.id === id) return false;
        const examStart = new Date(exam.start_date);
        const examEnd = new Date(exam.end_date);
        return (
          (startDate <= examEnd && endDate >= examStart) ||
          (examStart <= endDate && examEnd >= startDate)
        );
      });

      if (overlapping.length > 0) {
        throw new Error('Exam periods cannot overlap');
      }
    }

    // Update exam schedule
    const updatedExam = await schoolAcademicCalendarRepository.updateExamSchedule(id, {
      exam_name: request.examName,
      start_date: request.startDate,
      end_date: request.endDate,
    });

    // Get board information for UI model
    const schoolGrade = await schoolRepository.getSchoolGradeById(existingExam.school_grade_id || '');
    if (!schoolGrade) {
      throw new Error('School grade not found');
    }

    const boardGrade = await boardRepository.getBoardGradeById(schoolGrade.board_grade_id || '');
    if (!boardGrade) {
      throw new Error('Board grade not found');
    }

    const board = await boardRepository.getBoardById(boardGrade.board_id);
    if (!board) {
      throw new Error('Board not found');
    }

    return {
      id: updatedExam.id,
      boardGradeId: schoolGrade.board_grade_id || '',
      academicYearId: updatedExam.school_grade_academic_year_id || '',
      boardId: board.id,
      boardTitle: board.title,
      grade: schoolGrade.grade,
      examName: updatedExam.exam_name,
      startDate: updatedExam.start_date,
      endDate: updatedExam.end_date,
      createdAt: updatedExam.created_at || new Date().toISOString(),
      updatedAt: updatedExam.updated_at || new Date().toISOString(),
      source: 'school',
    };
  } catch (error) {
    console.error('[academicCalendarService] Error updating school exam schedule:', error);
    throw error;
  }
}

/**
 * Delete school exam schedule
 */
export async function deleteSchoolExamSchedule(id: string): Promise<void> {
  try {
    await schoolAcademicCalendarRepository.deleteExamSchedule(id);
  } catch (error) {
    console.error('[academicCalendarService] Error deleting school exam schedule:', error);
    throw error;
  }
}

/**
 * Create school holiday
 */
export async function createSchoolHoliday(
  schoolGradeId: string,
  academicYearId: string,
  request: UIHolidayCreateRequest
): Promise<UIHoliday> {
  try {
    // Validate school academic year exists
    const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearById(academicYearId);
    if (!schoolYear || schoolYear.school_grade_id !== schoolGradeId) {
      throw new Error('School academic year not found');
    }

    // Validate dates
    const startDate = new Date(request.startDate);
    const endDate = new Date(request.endDate);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      throw new Error('Invalid date format');
    }

    if (startDate >= endDate) {
      throw new Error('End date must be after start date');
    }

    // Validate dates are within academic year
    const yearStart = new Date(schoolYear.start_date);
    const yearEnd = new Date(schoolYear.end_date);
    if (startDate < yearStart || endDate > yearEnd) {
      throw new Error('Holiday dates must fall within the school academic year');
    }

    // Create holiday
    const holiday = await schoolAcademicCalendarRepository.createHoliday({
      school_grade_academic_year_id: academicYearId,
      name: request.name,
      start_date: request.startDate,
      end_date: request.endDate,
    });

    return {
      id: holiday.id,
      academicYearId: academicYearId,
      name: holiday.name,
      startDate: holiday.start_date,
      endDate: holiday.end_date,
      createdAt: holiday.created_at || new Date().toISOString(),
      updatedAt: holiday.updated_at || new Date().toISOString(),
      source: 'school',
    };
  } catch (error) {
    console.error('[academicCalendarService] Error creating school holiday:', error);
    throw error;
  }
}

/**
 * Update school holiday
 */
export async function updateSchoolHoliday(
  id: string,
  request: UIHolidayUpdateRequest
): Promise<UIHoliday> {
  try {
    // Get existing holiday
    const existingHoliday = await schoolAcademicCalendarRepository.getHolidayById(id, true);
    if (!existingHoliday || !('school_grade_academic_year_id' in existingHoliday)) {
      throw new Error('School holiday not found');
    }

    // Validate dates if provided
    if (request.startDate && request.endDate) {
      const startDate = new Date(request.startDate);
      const endDate = new Date(request.endDate);

      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        throw new Error('Invalid date format');
      }

      if (startDate >= endDate) {
        throw new Error('End date must be after start date');
      }

      // Get school academic year to validate dates
      const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearById(
        existingHoliday.school_grade_academic_year_id
      );
      if (schoolYear) {
        const yearStart = new Date(schoolYear.start_date);
        const yearEnd = new Date(schoolYear.end_date);
        if (startDate < yearStart || endDate > yearEnd) {
          throw new Error('Holiday dates must fall within the school academic year');
        }
      }
    }

    // Update holiday
    const updatedHoliday = await schoolAcademicCalendarRepository.updateHoliday(id, {
      name: request.name,
      start_date: request.startDate,
      end_date: request.endDate,
    });

    return {
      id: updatedHoliday.id,
      academicYearId: updatedHoliday.school_grade_academic_year_id,
      name: updatedHoliday.name,
      startDate: updatedHoliday.start_date,
      endDate: updatedHoliday.end_date,
      createdAt: updatedHoliday.created_at || new Date().toISOString(),
      updatedAt: updatedHoliday.updated_at || new Date().toISOString(),
      source: 'school',
    };
  } catch (error) {
    console.error('[academicCalendarService] Error updating school holiday:', error);
    throw error;
  }
}

/**
 * Delete school holiday
 */
export async function deleteSchoolHoliday(id: string): Promise<void> {
  try {
    await schoolAcademicCalendarRepository.deleteHoliday(id);
  } catch (error) {
    console.error('[academicCalendarService] Error deleting school holiday:', error);
    throw error;
  }
}
