import { supabase } from '@/lib/supabase';
import { AcademicCalendarRepository } from '../interfaces/AcademicCalendarRepository';
import {
  BoardGradeExamSchedule,
  BoardGradeAcademicYear,
  BoardGradeAcademicYearHoliday,
} from '@/lib/types/dataModels';

export class AcademicCalendarRepositoryImpl implements AcademicCalendarRepository {
  // Academic Year methods
  async getAcademicYearsByBoardGrade(boardGradeId: string): Promise<BoardGradeAcademicYear[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_academic_year')
        .select('*')
        .eq('board_grade_id', boardGradeId)
        .order('start_date', { ascending: true });

      if (error) throw error;
      return data as BoardGradeAcademicYear[];
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error getting academic years:', error);
      throw error;
    }
  }

  async getAcademicYearById(id: string): Promise<BoardGradeAcademicYear | null> {
    try {
      const { data, error } = await supabase
        .from('board_grade_academic_year')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }
      return data as BoardGradeAcademicYear;
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error getting academic year:', error);
      throw error;
    }
  }

  async createAcademicYear(data: Partial<BoardGradeAcademicYear>): Promise<BoardGradeAcademicYear> {
    try {
      const { data: result, error } = await supabase
        .from('board_grade_academic_year')
        .insert([data])
        .select()
        .single();

      if (error) throw error;
      return result as BoardGradeAcademicYear;
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error creating academic year:', error);
      throw error;
    }
  }

  async updateAcademicYear(id: string, data: Partial<BoardGradeAcademicYear>): Promise<BoardGradeAcademicYear> {
    try {
      const { data: result, error } = await supabase
        .from('board_grade_academic_year')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return result as BoardGradeAcademicYear;
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error updating academic year:', error);
      throw error;
    }
  }

  async deleteAcademicYear(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('board_grade_academic_year')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error deleting academic year:', error);
      throw error;
    }
  }

  async copyAcademicYear(
    sourceId: string,
    targetBoardGradeId: string,
    newName: string
  ): Promise<BoardGradeAcademicYear> {
    try {
      // Get source academic year
      const sourceYear = await this.getAcademicYearById(sourceId);
      if (!sourceYear) {
        throw new Error('Source academic year not found');
      }

      // Create new academic year
      const newAcademicYear = await this.createAcademicYear({
        board_grade_id: targetBoardGradeId,
        name: newName,
        start_date: sourceYear.start_date,
        end_date: sourceYear.end_date,
      });

      // Copy exam schedules
      const examSchedules = await this.getExamSchedulesByAcademicYear(sourceId);
      if (examSchedules.length > 0) {
        const examScheduleInserts = examSchedules.map((exam) => ({
          board_grade_id: targetBoardGradeId,
          academic_year_id: newAcademicYear.id,
          exam_name: exam.exam_name,
          start_date: exam.start_date,
          end_date: exam.end_date,
        }));

        for (const exam of examScheduleInserts) {
          await this.createExamSchedule(exam);
        }
      }

      // Copy holidays
      const holidays = await this.getHolidaysByAcademicYear(sourceId);
      if (holidays.length > 0) {
        const holidayInserts = holidays.map((holiday) => ({
          board_grade_academic_year_id: newAcademicYear.id,
          name: holiday.name,
          start_date: holiday.start_date,
          end_date: holiday.end_date,
        }));

        for (const holiday of holidayInserts) {
          await this.createHoliday(holiday);
        }
      }

      return newAcademicYear;
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error copying academic year:', error);
      throw error;
    }
  }

  // Holiday methods
  async getHolidaysByAcademicYear(academicYearId: string): Promise<BoardGradeAcademicYearHoliday[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_academic_year_holiday')
        .select('*')
        .eq('board_grade_academic_year_id', academicYearId)
        .order('start_date', { ascending: true });

      if (error) throw error;
      return data as BoardGradeAcademicYearHoliday[];
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error getting holidays:', error);
      throw error;
    }
  }

  async getHolidayById(id: string): Promise<BoardGradeAcademicYearHoliday | null> {
    try {
      const { data, error } = await supabase
        .from('board_grade_academic_year_holiday')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }
      return data as BoardGradeAcademicYearHoliday;
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error getting holiday:', error);
      throw error;
    }
  }

  async createHoliday(data: Partial<BoardGradeAcademicYearHoliday>): Promise<BoardGradeAcademicYearHoliday> {
    try {
      const { data: result, error } = await supabase
        .from('board_grade_academic_year_holiday')
        .insert([data])
        .select()
        .single();

      if (error) throw error;
      return result as BoardGradeAcademicYearHoliday;
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error creating holiday:', error);
      throw error;
    }
  }

  async updateHoliday(id: string, data: Partial<BoardGradeAcademicYearHoliday>): Promise<BoardGradeAcademicYearHoliday> {
    try {
      const { data: result, error } = await supabase
        .from('board_grade_academic_year_holiday')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return result as BoardGradeAcademicYearHoliday;
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error updating holiday:', error);
      throw error;
    }
  }

  async deleteHoliday(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('board_grade_academic_year_holiday')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error deleting holiday:', error);
      throw error;
    }
  }

  // Exam Schedule methods
  async getExamSchedulesByBoardGrade(boardGradeId: string): Promise<BoardGradeExamSchedule[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_exam_schedule')
        .select('*')
        .eq('board_grade_id', boardGradeId)
        .order('start_date', { ascending: true });

      if (error) {
        console.error('[AcademicCalendarRepository] Error getting exam schedules:', error);
        throw error;
      }

      return data as BoardGradeExamSchedule[];
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error getting exam schedules:', error);
      throw error;
    }
  }

  async getExamScheduleById(id: string): Promise<BoardGradeExamSchedule | null> {
    try {
      const { data, error } = await supabase
        .from('board_grade_exam_schedule')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[AcademicCalendarRepository] Error getting exam schedule:', error);
        throw error;
      }

      return data as BoardGradeExamSchedule;
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error getting exam schedule:', error);
      throw error;
    }
  }

  async createExamSchedule(data: Partial<BoardGradeExamSchedule>): Promise<BoardGradeExamSchedule> {
    try {
      const { data: result, error } = await supabase
        .from('board_grade_exam_schedule')
        .insert([{
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('[AcademicCalendarRepository] Error creating exam schedule:', error);
        throw error;
      }

      return result as BoardGradeExamSchedule;
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error creating exam schedule:', error);
      throw error;
    }
  }

  async updateExamSchedule(id: string, data: Partial<BoardGradeExamSchedule>): Promise<BoardGradeExamSchedule> {
    try {
      const { data: result, error } = await supabase
        .from('board_grade_exam_schedule')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[AcademicCalendarRepository] Error updating exam schedule:', error);
        throw error;
      }

      return result as BoardGradeExamSchedule;
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error updating exam schedule:', error);
      throw error;
    }
  }

  async getExamSchedulesByAcademicYear(academicYearId: string): Promise<BoardGradeExamSchedule[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_exam_schedule')
        .select('*')
        .eq('academic_year_id', academicYearId)
        .order('start_date', { ascending: true });

      if (error) {
        console.error('[AcademicCalendarRepository] Error getting exam schedules by academic year:', error);
        throw error;
      }

      return data as BoardGradeExamSchedule[];
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error getting exam schedules by academic year:', error);
      throw error;
    }
  }

  async deleteExamSchedule(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('board_grade_exam_schedule')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('[AcademicCalendarRepository] Error deleting exam schedule:', error);
        throw error;
      }
    } catch (error) {
      console.error('[AcademicCalendarRepository] Error deleting exam schedule:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const academicCalendarRepository = new AcademicCalendarRepositoryImpl();

