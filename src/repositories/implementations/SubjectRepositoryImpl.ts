import { supabase } from '@/lib/supabase';
import { SubjectRepository } from '../interfaces/SubjectRepository';
import { BoardGradeSubjects, BoardGradeSubjectLessons, StudentTopicProgress, SchoolGradeSubjects, PracticeConfiguration } from '@/lib/types/dataModels';
import { practiceConfigurationRepository } from './PracticeConfigurationRepositoryImpl';

export class SubjectRepositoryImpl implements SubjectRepository {
  async getSubjects(boardGradeId: string): Promise<BoardGradeSubjects[]> {
    const { data, error } = await supabase
      .from('board_grade_subjects')
      .select('*')
      .eq('board_grade_id', boardGradeId);

    if (error) throw error;
    return data as BoardGradeSubjects[];
  }

  async getAllSubjects(): Promise<BoardGradeSubjects[]> {
    const { data, error } = await supabase
      .from('board_grade_subjects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as BoardGradeSubjects[];
  }

  async getSubjectById(subjectId: string): Promise<BoardGradeSubjects | null> {
    const { data, error } = await supabase
      .from('board_grade_subjects')
      .select('*')
      .eq('id', subjectId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw error;
    }
    return data as BoardGradeSubjects;
  }

  async getLessons(subjectId: string): Promise<BoardGradeSubjectLessons[]> {
    const { data, error } = await supabase
      .from('board_grade_subject_lessons')
      .select('*')
      .eq('board_grade_subject_id', subjectId)
      .neq('status', 'deleted')
      .order('order_number', { ascending: true });

    if (error) throw error;
    return data as BoardGradeSubjectLessons[];
  }

  async getLessonById(lessonId: string): Promise<BoardGradeSubjectLessons | null> {
    const { data, error } = await supabase
      .from('board_grade_subject_lessons')
      .select('*')
      .eq('id', lessonId)
      .neq('status', 'deleted')
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as BoardGradeSubjectLessons;
  }

  async getAllProgressForSubject(userId: string, subjectId: string): Promise<StudentTopicProgress[]> {
    // This assumes you have a way to join topics to subjectId, e.g., via a view or by fetching all topics for the subject first
    // For now, fetch all progress for the user, then filter by subjectId in the service layer if needed
    const { data, error } = await supabase
      .from('student_topic_progress')
      .select('*')
      .eq('user_id', userId);
    if (error) throw error;
    return data as StudentTopicProgress[];
  }

  /**
   * Get subjects taught by a specific teacher
   */
  async getSubjectsByTeacherId(teacherId: string): Promise<SchoolGradeSubjects[]> {
    try {
      const { data, error } = await supabase
        .from('school_grade_subjects')
        .select('*')
        .eq('teacher_id', teacherId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('[SubjectRepository] Error retrieving subjects by teacher ID:', error);
        return [];
      }

      return data as SchoolGradeSubjects[];
    } catch (error) {
      console.error('[SubjectRepository] Error retrieving subjects by teacher ID:', error);
      return [];
    }
  }

  /**
   * Get board subjects assigned to a platform teacher
   */
  async getSubjectsByPlatformTeacher(platformTeacherId: string): Promise<BoardGradeSubjects[]> {
    try {
      // First get the subject IDs assigned to this platform teacher
      const { data: assignments, error: assignmentsError } = await supabase
        .from('board_grade_subject_teachers')
        .select('board_grade_subject_id')
        .eq('platform_teacher_id', platformTeacherId)
        .eq('status', 'active');

      if (assignmentsError) {
        console.error('[SubjectRepository] Error retrieving teacher assignments:', assignmentsError);
        return [];
      }

      if (!assignments || assignments.length === 0) {
        return [];
      }

      // Extract subject IDs
      const subjectIds = assignments
        .map(assignment => assignment.board_grade_subject_id)
        .filter((id): id is string => id !== null);

      if (subjectIds.length === 0) {
        return [];
      }

      // Fetch the actual subject details
      const { data: subjects, error: subjectsError } = await supabase
        .from('board_grade_subjects')
        .select('*')
        .in('id', subjectIds)
        .order('title');

      if (subjectsError) {
        console.error('[SubjectRepository] Error retrieving subjects:', subjectsError);
        return [];
      }

      return subjects as BoardGradeSubjects[];
    } catch (error) {
      console.error('[SubjectRepository] Error retrieving subjects by platform teacher ID:', error);
      return [];
    }
  }

  /**
   * Create a new board subject
   */
  async createBoardSubject(data: Partial<BoardGradeSubjects>): Promise<BoardGradeSubjects> {
    const { data: subject, error } = await supabase
      .from('board_grade_subjects')
      .insert(data)
      .select()
      .single();

    if (error) throw error;
    return subject as BoardGradeSubjects;
  }

  /**
   * Update a board subject
   */
  async updateBoardSubject(id: string, data: Partial<BoardGradeSubjects>): Promise<BoardGradeSubjects> {
    const { data: subject, error } = await supabase
      .from('board_grade_subjects')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return subject as BoardGradeSubjects;
  }

  /**
   * Update subject status for Platform Teacher workflow
   */
  async updateSubjectStatus(id: string, status: 'incomplete' | 'complete' | 'published'): Promise<BoardGradeSubjects> {
    const { data: subject, error } = await supabase
      .from('board_grade_subjects')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return subject as BoardGradeSubjects;
  }

  /**
   * Publish a subject - sets published_at, published_by, and status='published'
   */
  async publishSubject(id: string, publishedBy: string): Promise<BoardGradeSubjects> {
    const { data: subject, error } = await supabase
      .from('board_grade_subjects')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
        published_by: publishedBy,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return subject as BoardGradeSubjects;
  }

  /**
   * Update textbook file URL for a subject
   */
  async updateTextbookFile(id: string, fileUrl: string): Promise<BoardGradeSubjects> {
    const { data: subject, error } = await supabase
      .from('board_grade_subjects')
      .update({
        textbook_file: fileUrl,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return subject as BoardGradeSubjects;
  }

  /**
   * Unpublish a subject (sets status back to 'complete', clears published_at and published_by)
   */
  async unpublishSubject(id: string): Promise<BoardGradeSubjects> {
    const { data: subject, error } = await supabase
      .from('board_grade_subjects')
      .update({
        status: 'complete',
        published_at: null,
        published_by: null,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return subject as BoardGradeSubjects;
  }

  /**
   * Update subject version and published year
   */
  async updateSubjectVersion(id: string, version: string, publishedYear: string): Promise<BoardGradeSubjects> {
    const { data: subject, error } = await supabase
      .from('board_grade_subjects')
      .update({
        version,
        published_year: publishedYear,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return subject as BoardGradeSubjects;
  }

  /**
   * Create a new lesson
   */
  async createLesson(data: Partial<BoardGradeSubjectLessons>): Promise<BoardGradeSubjectLessons> {
    const { data: lesson, error } = await supabase
      .from('board_grade_subject_lessons')
      .insert({
        ...data,
        status: data.status || 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return lesson as BoardGradeSubjectLessons;
  }

  /**
   * Update a lesson
   */
  async updateLesson(id: string, data: Partial<BoardGradeSubjectLessons>): Promise<BoardGradeSubjectLessons> {
    const { data: lesson, error } = await supabase
      .from('board_grade_subject_lessons')
      .update({
        ...data,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return lesson as BoardGradeSubjectLessons;
  }

  /**
   * Soft delete a lesson (set status='deleted')
   */
  async deleteLesson(id: string): Promise<void> {
    const { error } = await supabase
      .from('board_grade_subject_lessons')
      .update({
        status: 'deleted',
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) throw error;
  }

  /**
   * Get practice configuration for a subject
   * Fetches the practice configuration linked to the subject
   * Note: Topics in the subject automatically inherit this configuration during daily practice
   */
  async getSubjectPracticeConfiguration(subjectId: string): Promise<PracticeConfiguration | null> {
    try {
      // First get the subject to find practice_configuration_id
      const subject = await this.getSubjectById(subjectId);
      if (!subject || !subject.practice_configuration_id) {
        return null;
      }

      // Use PracticeConfigurationRepository to fetch the configuration
      return practiceConfigurationRepository.getPracticeConfigurationById(subject.practice_configuration_id);
    } catch (error) {
      console.error('[SubjectRepository] Error getting subject practice configuration:', error);
      return null;
    }
  }
}

// Singleton export
export const subjectRepository = new SubjectRepositoryImpl(); 