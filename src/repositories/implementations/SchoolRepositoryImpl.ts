import { supabase } from '@/lib/supabase';
import { SchoolRepository } from '../interfaces/SchoolRepository';
import { SchoolGrades, SchoolGradeSubjects, Schools, SchoolsWithRelations } from '@/lib/types/dataModels';

export class SchoolRepositoryImpl implements SchoolRepository {
  // Existing methods
  async getSchoolGradeBySchoolAndGrade(schoolId: string, grade: number): Promise<SchoolGrades | null> {
    const { data, error } = await supabase
      .from('school_grades')
      .select('*')
      .eq('school_id', schoolId)
      .eq('grade', grade)
      .single();
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as SchoolGrades;
  }

  async getSchoolGradeSubjectsBySchoolGradeId(schoolGradeId: string): Promise<SchoolGradeSubjects[]> {
    const { data, error } = await supabase
      .from('school_grade_subjects')
      .select('*')
      .eq('school_grade_id', schoolGradeId);
    if (error) throw error;
    return data as SchoolGradeSubjects[];
  }

  // Methods with status filtering (status=null returns all records)
  async getSchoolGradeBySchoolAndGradeByStatus(schoolId: string, grade: number, status: 'active' | 'inactive' | null): Promise<SchoolGrades | null> {
    let query = supabase
      .from('school_grades')
      .select('*')
      .eq('school_id', schoolId)
      .eq('grade', grade);
    
    if (status !== null) {
      query = query.eq('status', status);
    }
    
    const { data, error } = await query.single();
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as SchoolGrades;
  }

  async getSchoolGradeSubjectsBySchoolGradeIdByStatus(schoolGradeId: string, status: 'assigned' | 'in_use' | null): Promise<SchoolGradeSubjects[]> {
    let query = supabase
      .from('school_grade_subjects')
      .select('*')
      .eq('school_grade_id', schoolGradeId);
    
    if (status !== null) {
      query = query.eq('status', status);
    }
    
    const { data, error } = await query;
    if (error) throw error;
    return data as SchoolGradeSubjects[];
  }

  async getSchoolGradeSubjectById(schoolGradeSubjectId: string): Promise<SchoolGradeSubjects | null> {
    const { data, error } = await supabase
      .from('school_grade_subjects')
      .select('*')
      .eq('id', schoolGradeSubjectId)
      .single();
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as SchoolGradeSubjects;
  }

  // New methods for platform admin
  async getAllSchools(): Promise<Schools[]> {
    try {
      const { data, error } = await supabase
        .from('schools')
        .select('*')
        .order('title', { ascending: true });

      if (error) {
        console.error('[SchoolRepository] Error retrieving schools:', error);
        return [];
      }

      return data as Schools[];
    } catch (error) {
      console.error('[SchoolRepository] Error retrieving schools:', error);
      return [];
    }
  }

  async getSchoolById(id: string): Promise<Schools | null> {
    try {
      const { data, error } = await supabase
        .from('schools')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[SchoolRepository] Error retrieving school:', error);
        return null;
      }

      return data as Schools;
    } catch (error) {
      console.error('[SchoolRepository] Error retrieving school:', error);
      return null;
    }
  }

  async getSchoolsExcludingGroupId(excludeGroupId: string): Promise<Schools[]> {
    try {
      const { data, error } = await supabase
        .from('schools')
        .select('*')
        .neq('group_id', excludeGroupId)
        .eq('status', 'active')
        .order('title', { ascending: true });

      if (error) {
        console.error('[SchoolRepository] Error retrieving schools excluding group:', error);
        return [];
      }
      return (data ?? []) as Schools[];
    } catch (error) {
      console.error('[SchoolRepository] Error retrieving schools excluding group:', error);
      return [];
    }
  }

  async getSchoolByGroupAndBoard(groupId: string, boardId: string): Promise<Schools | null> {
    try {
      const { data, error } = await supabase
        .from('schools')
        .select('*')
        .eq('group_id', groupId)
        .eq('board_id', boardId)
        .eq('status', 'active')
        .maybeSingle();

      if (error) {
        console.error('[SchoolRepository] Error retrieving school by group and board:', error);
        return null;
      }
      return data as Schools | null;
    } catch (error) {
      console.error('[SchoolRepository] Error retrieving school by group and board:', error);
      return null;
    }
  }

  async createSchool(schoolData: Partial<Schools>): Promise<Schools> {
    try {
      const { data, error } = await supabase
        .from('schools')
        .insert([{
          ...schoolData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('[SchoolRepository] Error creating school:', error);
        
        // Check if it's a foreign key constraint violation
        if (error.code === '23503') {
          throw new Error('Cannot create school because the specified group or board does not exist.');
        }
        
        throw error;
      }

      return data as Schools;
    } catch (error) {
      console.error('[SchoolRepository] Error creating school:', error);
      throw error;
    }
  }

  async updateSchool(id: string, schoolData: Partial<Schools>): Promise<Schools> {
    try {
      const { data, error } = await supabase
        .from('schools')
        .update({
          ...schoolData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[SchoolRepository] Error updating school:', error);
        
        // Check if it's a foreign key constraint violation
        if (error.code === '23503') {
          throw new Error('Cannot update school because the specified group or board does not exist.');
        }
        
        throw error;
      }

      return data as Schools;
    } catch (error) {
      console.error('[SchoolRepository] Error updating school:', error);
      throw error;
    }
  }

  async deleteSchool(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('schools')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('[SchoolRepository] Error deleting school:', error);
        
        // Check if it's a foreign key constraint violation
        if (error.code === '23503') {
          throw new Error('Cannot delete school because it has associated grades, subjects, students, or teachers. Please remove all associations first.');
        }
        
        throw error;
      }
    } catch (error) {
      console.error('[SchoolRepository] Error deleting school:', error);
      throw error;
    }
  }

  // School grades methods
  async getSchoolGradeById(id: string): Promise<SchoolGrades | null> {
    try {
      const { data, error } = await supabase
        .from('school_grades')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[SchoolRepository] Error retrieving school grade:', error);
        return null;
      }

      return data as SchoolGrades;
    } catch (error) {
      console.error('[SchoolRepository] Error retrieving school grade:', error);
      return null;
    }
  }

  async getSchoolGrades(schoolId: string): Promise<SchoolGrades[]> {
    try {
      const { data, error } = await supabase
        .from('school_grades')
        .select('*')
        .eq('school_id', schoolId)
        .order('grade', { ascending: true });

      if (error) {
        console.error('[SchoolRepository] Error retrieving school grades:', error);
        return [];
      }

      return data as SchoolGrades[];
    } catch (error) {
      console.error('[SchoolRepository] Error retrieving school grades:', error);
      return [];
    }
  }

  async createSchoolGrade(schoolGradeData: Partial<SchoolGrades>): Promise<SchoolGrades> {
    try {
      const { data, error } = await supabase
        .from('school_grades')
        .insert([{
          ...schoolGradeData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('[SchoolRepository] Error creating school grade:', error);
        
        // Check if it's a foreign key constraint violation
        if (error.code === '23503') {
          throw new Error('Cannot create school grade because the specified school or board grade does not exist.');
        }
        
        throw error;
      }

      return data as SchoolGrades;
    } catch (error) {
      console.error('[SchoolRepository] Error creating school grade:', error);
      throw error;
    }
  }

  async deleteSchoolGrade(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('school_grades')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('[SchoolRepository] Error deleting school grade:', error);
        
        // Check if it's a foreign key constraint violation (grade is being used)
        if (error.code === '23503') {
          throw new Error('Cannot delete this school grade because it has subjects or exam schedules associated with it. Please remove all associations first.');
        }
        
        throw error;
      }
    } catch (error) {
      console.error('[SchoolRepository] Error deleting school grade:', error);
      throw error;
    }
  }

  // Relationship methods
  async getSchoolWithRelations(schoolId: string): Promise<SchoolsWithRelations | null> {
    try {
      const { data, error } = await supabase
        .from('schools')
        .select(`
          *,
          school_grades (
            *,
            school_grade_subjects (*)
          )
        `)
        .eq('id', schoolId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[SchoolRepository] Error retrieving school with relations:', error);
        return null;
      }

      return data as SchoolsWithRelations;
    } catch (error) {
      console.error('[SchoolRepository] Error retrieving school with relations:', error);
      return null;
    }
  }

  async getAllSchoolsWithRelations(): Promise<SchoolsWithRelations[]> {
    try {
      const { data, error } = await supabase
        .from('schools')
        .select(`
          *,
          school_grades (
            *,
            school_grade_subjects (*)
          )
        `)
        .order('title', { ascending: true });

      if (error) {
        console.error('[SchoolRepository] Error retrieving schools with relations:', error);
        return [];
      }

      return data as SchoolsWithRelations[];
    } catch (error) {
      console.error('[SchoolRepository] Error retrieving schools with relations:', error);
      return [];
    }
  }

  /**
   * Update school grade subject
   */
  async updateSchoolGradeSubject(id: string, data: Partial<SchoolGradeSubjects>): Promise<SchoolGradeSubjects> {
    try {
      const { data: result, error } = await supabase
        .from('school_grade_subjects')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[SchoolRepository] Error updating school grade subject:', error);
        throw error;
      }

      return result as SchoolGradeSubjects;
    } catch (error) {
      console.error('[SchoolRepository] Error updating school grade subject:', error);
      throw error;
    }
  }

  /**
   * Update school grade subject status
   */
  async updateSchoolGradeSubjectStatus(id: string, status: 'assigned' | 'in_use'): Promise<SchoolGradeSubjects> {
    try {
      const { data: result, error } = await supabase
        .from('school_grade_subjects')
        .update({
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[SchoolRepository] Error updating school grade subject status:', error);
        throw error;
      }

      return result as SchoolGradeSubjects;
    } catch (error) {
      console.error('[SchoolRepository] Error updating school grade subject status:', error);
      throw error;
    }
  }

  /**
   * Mark school grade subject as in use (sets status='in_use' and first_used_at if null)
   */
  async markSchoolGradeSubjectInUse(id: string): Promise<SchoolGradeSubjects> {
    try {
      // First get the current record to check if first_used_at is null
      const current = await this.getSchoolGradeSubjectById(id);
      const updateData: Partial<SchoolGradeSubjects> = {
        status: 'in_use',
        updated_at: new Date().toISOString()
      };

      // Only set first_used_at if it's not already set
      if (!current?.first_used_at) {
        updateData.first_used_at = new Date().toISOString();
      }

      const { data: result, error } = await supabase
        .from('school_grade_subjects')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[SchoolRepository] Error marking school grade subject in use:', error);
        throw error;
      }

      return result as SchoolGradeSubjects;
    } catch (error) {
      console.error('[SchoolRepository] Error marking school grade subject in use:', error);
      throw error;
    }
  }

  /**
   * Get school grade subjects by board grade subject ID
   */
  async getSchoolGradeSubjectsByBoardSubjectId(boardGradeSubjectId: string): Promise<SchoolGradeSubjects[]> {
    try {
      const { data, error } = await supabase
        .from('school_grade_subjects')
        .select('*')
        .eq('board_grade_subject_id', boardGradeSubjectId);

      if (error) {
        console.error('[SchoolRepository] Error retrieving school grade subjects by board subject ID:', error);
        return [];
      }

      return data as SchoolGradeSubjects[];
    } catch (error) {
      console.error('[SchoolRepository] Error retrieving school grade subjects by board subject ID:', error);
      return [];
    }
  }
}

export const schoolRepository = new SchoolRepositoryImpl(); 