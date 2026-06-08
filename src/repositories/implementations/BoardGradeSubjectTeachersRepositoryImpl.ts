import { BoardGradeSubjectTeachersRepository } from '../interfaces/BoardGradeSubjectTeachersRepository';
import { supabase } from '@/lib/supabase';
import { BoardGradeSubjectTeachers, BoardGradeSubjects } from '@/lib/types/dataModels';

export class BoardGradeSubjectTeachersRepositoryImpl implements BoardGradeSubjectTeachersRepository {
  
  async getAllAssignments(): Promise<BoardGradeSubjectTeachers[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_teachers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[BoardGradeSubjectTeachersRepository] Error retrieving all assignments:', error);
        return [];
      }

      return data as BoardGradeSubjectTeachers[];
    } catch (error) {
      console.error('[BoardGradeSubjectTeachersRepository] Error retrieving all assignments:', error);
      return [];
    }
  }

  async getAssignmentById(id: string): Promise<BoardGradeSubjectTeachers | null> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_teachers')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        console.error('[BoardGradeSubjectTeachersRepository] Error retrieving assignment by ID:', error);
        return null;
      }

      return data as BoardGradeSubjectTeachers;
    } catch (error) {
      console.error('[BoardGradeSubjectTeachersRepository] Error retrieving assignment by ID:', error);
      return null;
    }
  }

  async createAssignment(data: Partial<BoardGradeSubjectTeachers>): Promise<BoardGradeSubjectTeachers> {
    try {
      const { data: result, error } = await supabase
        .from('board_grade_subject_teachers')
        .insert([{
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('[BoardGradeSubjectTeachersRepository] Error creating assignment:', error);
        throw error;
      }

      return result as BoardGradeSubjectTeachers;
    } catch (error) {
      console.error('[BoardGradeSubjectTeachersRepository] Error creating assignment:', error);
      throw error;
    }
  }

  async updateAssignment(id: string, data: Partial<BoardGradeSubjectTeachers>): Promise<BoardGradeSubjectTeachers> {
    try {
      const { data: result, error } = await supabase
        .from('board_grade_subject_teachers')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[BoardGradeSubjectTeachersRepository] Error updating assignment:', error);
        throw error;
      }

      return result as BoardGradeSubjectTeachers;
    } catch (error) {
      console.error('[BoardGradeSubjectTeachersRepository] Error updating assignment:', error);
      throw error;
    }
  }

  async deleteAssignment(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('board_grade_subject_teachers')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('[BoardGradeSubjectTeachersRepository] Error deleting assignment:', error);
        throw error;
      }
    } catch (error) {
      console.error('[BoardGradeSubjectTeachersRepository] Error deleting assignment:', error);
      throw error;
    }
  }

  async getAssignmentsByTeacher(platformTeacherId: string): Promise<BoardGradeSubjectTeachers[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_teachers')
        .select('*')
        .eq('platform_teacher_id', platformTeacherId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[BoardGradeSubjectTeachersRepository] Error retrieving assignments by teacher:', error);
        return [];
      }

      return data as BoardGradeSubjectTeachers[];
    } catch (error) {
      console.error('[BoardGradeSubjectTeachersRepository] Error retrieving assignments by teacher:', error);
      return [];
    }
  }

  async getAssignmentsBySubject(boardGradeSubjectId: string): Promise<BoardGradeSubjectTeachers[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_teachers')
        .select('*')
        .eq('board_grade_subject_id', boardGradeSubjectId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[BoardGradeSubjectTeachersRepository] Error retrieving assignments by subject:', error);
        return [];
      }

      return data as BoardGradeSubjectTeachers[];
    } catch (error) {
      console.error('[BoardGradeSubjectTeachersRepository] Error retrieving assignments by subject:', error);
      return [];
    }
  }

  async getActiveAssignmentsByTeacher(platformTeacherId: string): Promise<BoardGradeSubjectTeachers[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_teachers')
        .select('*')
        .eq('platform_teacher_id', platformTeacherId)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[BoardGradeSubjectTeachersRepository] Error retrieving active assignments by teacher:', error);
        return [];
      }

      return data as BoardGradeSubjectTeachers[];
    } catch (error) {
      console.error('[BoardGradeSubjectTeachersRepository] Error retrieving active assignments by teacher:', error);
      return [];
    }
  }

  async getUnassignedSubjects(): Promise<BoardGradeSubjects[]> {
    try {
      // Get all subjects
      const { data: allSubjects, error: subjectsError } = await supabase
        .from('board_grade_subjects')
        .select('*');

      if (subjectsError) {
        console.error('[BoardGradeSubjectTeachersRepository] Error retrieving all subjects:', subjectsError);
        return [];
      }

      // Get all assigned subject IDs
      const { data: assignments, error: assignmentsError } = await supabase
        .from('board_grade_subject_teachers')
        .select('board_grade_subject_id')
        .eq('status', 'active');

      if (assignmentsError) {
        console.error('[BoardGradeSubjectTeachersRepository] Error retrieving assignments:', assignmentsError);
        return [];
      }

      const assignedSubjectIds = new Set(assignments?.map(a => a.board_grade_subject_id) || []);
      
      // Filter out assigned subjects
      const unassignedSubjects = allSubjects?.filter(subject => 
        !assignedSubjectIds.has(subject.id)
      ) || [];

      return unassignedSubjects as BoardGradeSubjects[];
    } catch (error) {
      console.error('[BoardGradeSubjectTeachersRepository] Error retrieving unassigned subjects:', error);
      return [];
    }
  }

  async getAvailableSubjectsForTeacher(platformTeacherId: string): Promise<BoardGradeSubjects[]> {
    try {
      // Get all subjects
      const { data: allSubjects, error: subjectsError } = await supabase
        .from('board_grade_subjects')
        .select('*');

      if (subjectsError) {
        console.error('[BoardGradeSubjectTeachersRepository] Error retrieving all subjects:', subjectsError);
        return [];
      }

      // Get subjects already assigned to this teacher
      const { data: teacherAssignments, error: assignmentsError } = await supabase
        .from('board_grade_subject_teachers')
        .select('board_grade_subject_id')
        .eq('platform_teacher_id', platformTeacherId)
        .eq('status', 'active');

      if (assignmentsError) {
        console.error('[BoardGradeSubjectTeachersRepository] Error retrieving teacher assignments:', assignmentsError);
        return [];
      }

      const assignedSubjectIds = new Set(teacherAssignments?.map(a => a.board_grade_subject_id) || []);
      
      // Filter out already assigned subjects
      const availableSubjects = allSubjects?.filter(subject => 
        !assignedSubjectIds.has(subject.id)
      ) || [];

      return availableSubjects as BoardGradeSubjects[];
    } catch (error) {
      console.error('[BoardGradeSubjectTeachersRepository] Error retrieving available subjects for teacher:', error);
      return [];
    }
  }
}

export const boardGradeSubjectTeachersRepository = new BoardGradeSubjectTeachersRepositoryImpl();
