import { supabase } from '@/lib/supabase';
import { SchoolAcademicCalendarRepository } from '../interfaces/SchoolAcademicCalendarRepository';
import { academicCalendarRepository } from './AcademicCalendarRepositoryImpl';
import {
  SchoolGradeAcademicYear,
  SchoolGradeAcademicYearHoliday,
  BoardGradeAcademicYear,
  BoardGradeAcademicYearHoliday,
  BoardGradeExamSchedule,
  SchoolGradeExamSchedule,
} from '@/lib/types/dataModels';

export class SchoolAcademicCalendarRepositoryImpl implements SchoolAcademicCalendarRepository {
  // Academic Year methods
  async getAcademicYearsBySchoolGrade(schoolGradeId: string): Promise<SchoolGradeAcademicYear[]> {
    try {
      const { data, error } = await supabase
        .from('school_grade_academic_year')
        .select('*')
        .eq('school_grade_id', schoolGradeId)
        .order('start_date', { ascending: true });

      if (error) throw error;
      return data as SchoolGradeAcademicYear[];
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error getting academic years:', error);
      throw error;
    }
  }

  async getAcademicYearById(id: string): Promise<SchoolGradeAcademicYear | null> {
    try {
      const { data, error } = await supabase
        .from('school_grade_academic_year')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }
      return data as SchoolGradeAcademicYear;
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error getting academic year:', error);
      throw error;
    }
  }

  async getAcademicYearForSchoolGrade(
    schoolGradeId: string,
    academicYearName?: string
  ): Promise<SchoolGradeAcademicYear | null> {
    try {
      // First check school tables
      let query = supabase
        .from('school_grade_academic_year')
        .select('*')
        .eq('school_grade_id', schoolGradeId);

      if (academicYearName) {
        query = query.eq('name', academicYearName);
      }

      const { data: schoolYear, error: schoolError } = await query.order('start_date', { ascending: true }).maybeSingle();

      if (schoolError && schoolError.code !== 'PGRST116') throw schoolError;
      if (schoolYear) {
        return schoolYear as SchoolGradeAcademicYear;
      }

      // Fallback to board tables
      // Get board_grade_id from school_grade
      const { data: schoolGrade, error: schoolGradeError } = await supabase
        .from('school_grades')
        .select('board_grade_id')
        .eq('id', schoolGradeId)
        .single();

      if (schoolGradeError) throw schoolGradeError;
      if (!schoolGrade?.board_grade_id) {
        return null;
      }

      // Get board academic year
      const boardYears = await academicCalendarRepository.getAcademicYearsByBoardGrade(
        schoolGrade.board_grade_id
      );

      if (academicYearName) {
        const boardYear = boardYears.find((y) => y.name === academicYearName);
        if (boardYear) {
          // Return null but we know it's from board - caller should handle this
          return null;
        }
      }

      // Return first board year if no name specified, or null if name specified but not found
      return null;
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error getting academic year for school grade:', error);
      throw error;
    }
  }

  async createAcademicYear(
    data: Partial<SchoolGradeAcademicYear>
  ): Promise<SchoolGradeAcademicYear> {
    try {
      const { data: result, error } = await supabase
        .from('school_grade_academic_year')
        .insert([data])
        .select()
        .single();

      if (error) throw error;
      return result as SchoolGradeAcademicYear;
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error creating academic year:', error);
      throw error;
    }
  }

  async updateAcademicYear(
    id: string,
    data: Partial<SchoolGradeAcademicYear>
  ): Promise<SchoolGradeAcademicYear> {
    try {
      const { data: result, error } = await supabase
        .from('school_grade_academic_year')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return result as SchoolGradeAcademicYear;
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error updating academic year:', error);
      throw error;
    }
  }

  async deleteAcademicYear(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('school_grade_academic_year')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error deleting academic year:', error);
      throw error;
    }
  }

  async overrideFromBoard(
    boardAcademicYearId: string,
    schoolGradeId: string
  ): Promise<SchoolGradeAcademicYear> {
    try {
      // Get board academic year
      const boardYear = await academicCalendarRepository.getAcademicYearById(boardAcademicYearId);
      if (!boardYear) {
        throw new Error('Board academic year not found');
      }

      // Create school academic year
      const schoolYear = await this.createAcademicYear({
        school_grade_id: schoolGradeId,
        board_grade_academic_year_id: boardAcademicYearId,
        name: boardYear.name,
        start_date: boardYear.start_date,
        end_date: boardYear.end_date,
      });

      // Copy exam schedules
      const boardExams = await academicCalendarRepository.getExamSchedulesByAcademicYear(
        boardAcademicYearId
      );
      if (boardExams.length > 0) {
        for (const exam of boardExams) {
          await this.createExamSchedule({
            school_grade_id: schoolGradeId,
            school_grade_academic_year_id: schoolYear.id,
            board_grade_exam_schedule_id: exam.id,
            exam_name: exam.exam_name,
            start_date: exam.start_date,
            end_date: exam.end_date,
          });
        }
      }

      // Copy holidays
      const boardHolidays = await academicCalendarRepository.getHolidaysByAcademicYear(
        boardAcademicYearId
      );
      if (boardHolidays.length > 0) {
        for (const holiday of boardHolidays) {
          await this.createHoliday({
            school_grade_academic_year_id: schoolYear.id,
            board_grade_academic_year_holiday_id: holiday.id,
            name: holiday.name,
            start_date: holiday.start_date,
            end_date: holiday.end_date,
          });
        }
      }

      return schoolYear;
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error overriding from board:', error);
      throw error;
    }
  }

  // Holiday methods
  async getHolidaysByAcademicYear(
    academicYearId: string,
    isSchoolLevel: boolean
  ): Promise<Array<BoardGradeAcademicYearHoliday | SchoolGradeAcademicYearHoliday>> {
    try {
      if (isSchoolLevel) {
        const { data, error } = await supabase
          .from('school_grade_academic_year_holiday')
          .select('*')
          .eq('school_grade_academic_year_id', academicYearId)
          .order('start_date', { ascending: true });

        if (error) throw error;
        return data as SchoolGradeAcademicYearHoliday[];
      } else {
        return await academicCalendarRepository.getHolidaysByAcademicYear(academicYearId);
      }
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error getting holidays:', error);
      throw error;
    }
  }

  async getHolidayById(
    id: string,
    isSchoolLevel: boolean
  ): Promise<BoardGradeAcademicYearHoliday | SchoolGradeAcademicYearHoliday | null> {
    try {
      if (isSchoolLevel) {
        const { data, error } = await supabase
          .from('school_grade_academic_year_holiday')
          .select('*')
          .eq('id', id)
          .single();

        if (error) {
          if (error.code === 'PGRST116') return null;
          throw error;
        }
        return data as SchoolGradeAcademicYearHoliday;
      } else {
        return await academicCalendarRepository.getHolidayById(id);
      }
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error getting holiday:', error);
      throw error;
    }
  }

  async createHoliday(
    data: Partial<SchoolGradeAcademicYearHoliday>
  ): Promise<SchoolGradeAcademicYearHoliday> {
    try {
      const { data: result, error } = await supabase
        .from('school_grade_academic_year_holiday')
        .insert([data])
        .select()
        .single();

      if (error) throw error;
      return result as SchoolGradeAcademicYearHoliday;
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error creating holiday:', error);
      throw error;
    }
  }

  async updateHoliday(
    id: string,
    data: Partial<SchoolGradeAcademicYearHoliday>
  ): Promise<SchoolGradeAcademicYearHoliday> {
    try {
      const { data: result, error } = await supabase
        .from('school_grade_academic_year_holiday')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return result as SchoolGradeAcademicYearHoliday;
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error updating holiday:', error);
      throw error;
    }
  }

  async deleteHoliday(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('school_grade_academic_year_holiday')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error deleting holiday:', error);
      throw error;
    }
  }

  // Exam Schedule methods
  async getExamSchedulesByAcademicYear(
    academicYearId: string,
    isSchoolLevel: boolean
  ): Promise<Array<BoardGradeExamSchedule | SchoolGradeExamSchedule>> {
    try {
      if (isSchoolLevel) {
        const { data, error } = await supabase
          .from('school_grade_exam_schedule')
          .select('*')
          .eq('school_grade_academic_year_id', academicYearId)
          .order('start_date', { ascending: true });

        if (error) throw error;
        return data as SchoolGradeExamSchedule[];
      } else {
        return await academicCalendarRepository.getExamSchedulesByAcademicYear(academicYearId);
      }
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error getting exam schedules:', error);
      throw error;
    }
  }

  async getExamScheduleById(
    id: string,
    isSchoolLevel: boolean
  ): Promise<BoardGradeExamSchedule | SchoolGradeExamSchedule | null> {
    try {
      if (isSchoolLevel) {
        const { data, error } = await supabase
          .from('school_grade_exam_schedule')
          .select('*')
          .eq('id', id)
          .single();

        if (error) {
          if (error.code === 'PGRST116') return null;
          throw error;
        }
        return data as SchoolGradeExamSchedule;
      } else {
        return await academicCalendarRepository.getExamScheduleById(id);
      }
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error getting exam schedule:', error);
      throw error;
    }
  }

  async createExamSchedule(
    data: Partial<SchoolGradeExamSchedule>
  ): Promise<SchoolGradeExamSchedule> {
    try {
      const { data: result, error } = await supabase
        .from('school_grade_exam_schedule')
        .insert([{
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return result as SchoolGradeExamSchedule;
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error creating exam schedule:', error);
      throw error;
    }
  }

  async updateExamSchedule(
    id: string,
    data: Partial<SchoolGradeExamSchedule>
  ): Promise<SchoolGradeExamSchedule> {
    try {
      const { data: result, error } = await supabase
        .from('school_grade_exam_schedule')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return result as SchoolGradeExamSchedule;
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error updating exam schedule:', error);
      throw error;
    }
  }

  async deleteExamSchedule(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('school_grade_exam_schedule')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('[SchoolAcademicCalendarRepository] Error deleting exam schedule:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const schoolAcademicCalendarRepository = new SchoolAcademicCalendarRepositoryImpl();
