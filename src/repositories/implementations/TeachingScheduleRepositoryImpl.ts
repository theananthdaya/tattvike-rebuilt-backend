import { supabase } from '@/lib/supabase';
import { TeachingScheduleRepository } from '../interfaces/TeachingScheduleRepository';
import {
  BoardGradeSubjectTeachingSchedule,
  SchoolGradeSubjectTeachingSchedule,
} from '@/lib/types/dataModels';

export class TeachingScheduleRepositoryImpl implements TeachingScheduleRepository {
  // Board-level methods (Platform Teacher)
  async getTeachingSchedulesBySubject(
    subjectId: string,
    academicYearId: string
  ): Promise<BoardGradeSubjectTeachingSchedule[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_teaching_schedule')
        .select('*')
        .eq('board_grade_subject_id', subjectId)
        .eq('board_grade_academic_year_id', academicYearId)
        .order('scheduled_start_date', { ascending: true });

      if (error) throw error;
      return data as BoardGradeSubjectTeachingSchedule[];
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error getting teaching schedules:', error);
      throw error;
    }
  }

  async getTeachingScheduleByTopic(
    topicId: string,
    subjectId: string,
    academicYearId: string
  ): Promise<BoardGradeSubjectTeachingSchedule | null> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_teaching_schedule')
        .select('*')
        .eq('board_grade_subject_lesson_topic_id', topicId)
        .eq('board_grade_subject_id', subjectId)
        .eq('board_grade_academic_year_id', academicYearId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }
      return data as BoardGradeSubjectTeachingSchedule;
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error getting teaching schedule by topic:', error);
      throw error;
    }
  }

  async createTeachingSchedule(
    data: Partial<BoardGradeSubjectTeachingSchedule>
  ): Promise<BoardGradeSubjectTeachingSchedule> {
    try {
      const { data: result, error } = await supabase
        .from('board_grade_subject_teaching_schedule')
        .insert([{
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return result as BoardGradeSubjectTeachingSchedule;
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error creating teaching schedule:', error);
      throw error;
    }
  }

  async createTeachingSchedulesBulk(
    schedules: Partial<BoardGradeSubjectTeachingSchedule>[]
  ): Promise<BoardGradeSubjectTeachingSchedule[]> {
    try {
      const schedulesWithTimestamps = schedules.map(schedule => ({
        ...schedule,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));

      const { data, error } = await supabase
        .from('board_grade_subject_teaching_schedule')
        .insert(schedulesWithTimestamps)
        .select();

      if (error) throw error;
      return data as BoardGradeSubjectTeachingSchedule[];
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error creating teaching schedules bulk:', error);
      throw error;
    }
  }

  async updateTeachingSchedule(
    id: string,
    data: Partial<BoardGradeSubjectTeachingSchedule>
  ): Promise<BoardGradeSubjectTeachingSchedule> {
    try {
      const { data: result, error } = await supabase
        .from('board_grade_subject_teaching_schedule')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return result as BoardGradeSubjectTeachingSchedule;
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error updating teaching schedule:', error);
      throw error;
    }
  }

  async deleteTeachingSchedule(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('board_grade_subject_teaching_schedule')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error deleting teaching schedule:', error);
      throw error;
    }
  }

  async deleteTeachingSchedulesBySubject(
    subjectId: string,
    academicYearId: string
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('board_grade_subject_teaching_schedule')
        .delete()
        .eq('board_grade_subject_id', subjectId)
        .eq('board_grade_academic_year_id', academicYearId);

      if (error) throw error;
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error deleting teaching schedules by subject:', error);
      throw error;
    }
  }

  // School-level methods (School Teacher)
  async getSchoolTeachingSchedulesBySubject(
    schoolSubjectId: string,
    academicYearId: string
  ): Promise<SchoolGradeSubjectTeachingSchedule[]> {
    try {
      const { data, error } = await supabase
        .from('school_grade_subject_teaching_schedule')
        .select('*')
        .eq('school_grade_subject_id', schoolSubjectId)
        .eq('school_grade_academic_year_id', academicYearId)
        .order('scheduled_start_date', { ascending: true });

      if (error) throw error;
      return data as SchoolGradeSubjectTeachingSchedule[];
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error getting school teaching schedules:', error);
      throw error;
    }
  }

  async getSchoolTeachingScheduleByTopic(
    topicId: string,
    schoolSubjectId: string,
    academicYearId: string
  ): Promise<SchoolGradeSubjectTeachingSchedule | null> {
    try {
      const { data, error } = await supabase
        .from('school_grade_subject_teaching_schedule')
        .select('*')
        .eq('board_grade_subject_lesson_topic_id', topicId)
        .eq('school_grade_subject_id', schoolSubjectId)
        .eq('school_grade_academic_year_id', academicYearId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }
      return data as SchoolGradeSubjectTeachingSchedule;
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error getting school teaching schedule by topic:', error);
      throw error;
    }
  }

  async createSchoolTeachingSchedule(
    data: Partial<SchoolGradeSubjectTeachingSchedule>
  ): Promise<SchoolGradeSubjectTeachingSchedule> {
    try {
      const { data: result, error } = await supabase
        .from('school_grade_subject_teaching_schedule')
        .insert([{
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return result as SchoolGradeSubjectTeachingSchedule;
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error creating school teaching schedule:', error);
      throw error;
    }
  }

  async createSchoolTeachingSchedulesBulk(
    schedules: Partial<SchoolGradeSubjectTeachingSchedule>[]
  ): Promise<SchoolGradeSubjectTeachingSchedule[]> {
    try {
      const schedulesWithTimestamps = schedules.map(schedule => ({
        ...schedule,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));

      const { data, error } = await supabase
        .from('school_grade_subject_teaching_schedule')
        .insert(schedulesWithTimestamps)
        .select();

      if (error) throw error;
      return data as SchoolGradeSubjectTeachingSchedule[];
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error creating school teaching schedules bulk:', error);
      throw error;
    }
  }

  async updateSchoolTeachingSchedule(
    id: string,
    data: Partial<SchoolGradeSubjectTeachingSchedule>
  ): Promise<SchoolGradeSubjectTeachingSchedule> {
    try {
      const { data: result, error } = await supabase
        .from('school_grade_subject_teaching_schedule')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return result as SchoolGradeSubjectTeachingSchedule;
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error updating school teaching schedule:', error);
      throw error;
    }
  }

  async deleteSchoolTeachingSchedule(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('school_grade_subject_teaching_schedule')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error deleting school teaching schedule:', error);
      throw error;
    }
  }

  async deleteSchoolTeachingSchedulesBySubject(
    schoolSubjectId: string,
    academicYearId: string
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('school_grade_subject_teaching_schedule')
        .delete()
        .eq('school_grade_subject_id', schoolSubjectId)
        .eq('school_grade_academic_year_id', academicYearId);

      if (error) throw error;
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error deleting school teaching schedules by subject:', error);
      throw error;
    }
  }

  // Fallback method
  async getTeachingScheduleForSchoolSubject(
    schoolSubjectId: string,
    academicYearId: string
  ): Promise<{
    schedules: Array<BoardGradeSubjectTeachingSchedule | SchoolGradeSubjectTeachingSchedule>;
    source: 'school' | 'board';
  }> {
    try {
      // First check school tables
      const schoolSchedules = await this.getSchoolTeachingSchedulesBySubject(
        schoolSubjectId,
        academicYearId
      );

      if (schoolSchedules.length > 0) {
        return {
          schedules: schoolSchedules,
          source: 'school',
        };
      }

      // Fallback to board tables
      // Need to get board_grade_subject_id and find the corresponding board academic year
      const { data: schoolSubject, error: schoolSubjectError } = await supabase
        .from('school_grade_subjects')
        .select('board_grade_subject_id, school_grade_id')
        .eq('id', schoolSubjectId)
        .single();

      if (schoolSubjectError) throw schoolSubjectError;
      if (!schoolSubject?.board_grade_subject_id || !schoolSubject?.school_grade_id) {
        return { schedules: [], source: 'board' };
      }

      // Check if academicYearId is a school academic year - if so, get the board academic year ID
      const { data: schoolAcademicYear, error: schoolYearError } = await supabase
        .from('school_grade_academic_year')
        .select('board_grade_academic_year_id, name')
        .eq('id', academicYearId)
        .maybeSingle();

      let boardAcademicYearId: string | null = null;

      if (schoolAcademicYear && schoolAcademicYear.board_grade_academic_year_id) {
        // School has overridden, use the referenced board academic year ID
        boardAcademicYearId = schoolAcademicYear.board_grade_academic_year_id;
      } else {
        // Academic year ID might be a board academic year ID, or we need to find it
        // Get school grade to find board grade
        const { data: schoolGrade, error: schoolGradeError } = await supabase
          .from('school_grades')
          .select('board_grade_id')
          .eq('id', schoolSubject.school_grade_id)
          .single();

        if (schoolGradeError) throw schoolGradeError;
        if (!schoolGrade?.board_grade_id) {
          return { schedules: [], source: 'board' };
        }

        // Try to find board academic year by matching name or using the provided ID
        if (schoolAcademicYear?.name) {
          // Find board academic year with same name
          const { data: boardYears, error: boardYearsError } = await supabase
            .from('board_grade_academic_year')
            .select('id')
            .eq('board_grade_id', schoolGrade.board_grade_id)
            .eq('name', schoolAcademicYear.name)
            .maybeSingle();

          if (!boardYearsError && boardYears) {
            boardAcademicYearId = boardYears.id;
          }
        } else {
          // Assume the provided academicYearId is already a board academic year ID
          // Verify it belongs to the correct board grade
          const { data: boardYear, error: boardYearError } = await supabase
            .from('board_grade_academic_year')
            .select('id')
            .eq('id', academicYearId)
            .eq('board_grade_id', schoolGrade.board_grade_id)
            .maybeSingle();

          if (!boardYearError && boardYear) {
            boardAcademicYearId = academicYearId;
          }
        }
      }

      if (!boardAcademicYearId) {
        return { schedules: [], source: 'board' };
      }

      // Now fetch board teaching schedules using the board academic year ID
      const boardSchedules = await this.getTeachingSchedulesBySubject(
        schoolSubject.board_grade_subject_id,
        boardAcademicYearId
      );

      return {
        schedules: boardSchedules,
        source: 'board',
      };
    } catch (error) {
      console.error('[TeachingScheduleRepository] Error getting teaching schedule for school subject:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const teachingScheduleRepository = new TeachingScheduleRepositoryImpl();
