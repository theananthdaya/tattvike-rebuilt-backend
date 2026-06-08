import { ExamRepository } from '../interfaces/ExamRepository';
import { 
  SchoolGradeExamSchedule, 
  SchoolGradeExams, 
  SchoolGradeExamTopics,
  SchoolGradeExamPractice
} from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of ExamRepository
 * Handles all database operations related to exam schedules, exam details, and exam topics
 */
export class ExamRepositoryImpl implements ExamRepository {
  
  /**
   * Get exam schedule by ID
   */
  async getExamSchedule(examScheduleId: string): Promise<SchoolGradeExamSchedule | undefined> {
    try {
      const { data, error } = await supabase
        .from('school_grade_exam_schedule')
        .select('*')
        .eq('id', examScheduleId)
        .single();

      if (error) {
        console.error('[ExamRepository] Error retrieving exam schedule:', error);
        return undefined;
      }

      return data as SchoolGradeExamSchedule;
    } catch (error) {
      console.error('[ExamRepository] Error retrieving exam schedule:', error);
      return undefined;
    }
  }

  /**
   * Get subject exam details by subject exam ID
   */
  async getExamDetails(subjectExamId: string): Promise<SchoolGradeExams | undefined> {
    try {
      const { data, error } = await supabase
        .from('school_grade_exams')
        .select('*')
        .eq('id', subjectExamId)
        .single();

      if (error) {
        console.error('[ExamRepository] Error retrieving exam details:', error);
        return undefined;
      }

      return data as SchoolGradeExams;
    } catch (error) {
      console.error('[ExamRepository] Error retrieving exam details:', error);
      return undefined;
    }
  }

  /**
   * Get all exam practices for a subject exam (e.g. Practice 1, Practice 2).
   */
  async getSchoolGradeExamPracticesByExamId(schoolGradeExamId: string): Promise<SchoolGradeExamPractice[]> {
    try {
      const { data, error } = await supabase
        .from('school_grade_exam_practice')
        .select('*')
        .eq('school_grade_exam_id', schoolGradeExamId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('[ExamRepository] Error retrieving exam practices by exam id:', error);
        return [];
      }

      return (data ?? []) as SchoolGradeExamPractice[];
    } catch (error) {
      console.error('[ExamRepository] Error retrieving exam practices by exam id:', error);
      return [];
    }
  }

  /**
   * Get a single exam practice by ID.
   */
  async getSchoolGradeExamPracticeById(practiceId: string): Promise<SchoolGradeExamPractice | undefined> {
    try {
      const { data, error } = await supabase
        .from('school_grade_exam_practice')
        .select('*')
        .eq('id', practiceId)
        .single();

      if (error) {
        console.error('[ExamRepository] Error retrieving exam practice by id:', error);
        return undefined;
      }

      return data as SchoolGradeExamPractice;
    } catch (error) {
      console.error('[ExamRepository] Error retrieving exam practice by id:', error);
      return undefined;
    }
  }

  /**
   * Create a school_grade_exam_practice row (one practice slot for a subject exam).
   */
  async createSchoolGradeExamPractice(data: {
    school_grade_exam_id: string;
    practice_configuration_id: string;
  }): Promise<SchoolGradeExamPractice> {
    try {
      const { data: row, error } = await supabase
        .from('school_grade_exam_practice')
        .insert({
          school_grade_exam_id: data.school_grade_exam_id,
          practice_configuration_id: data.practice_configuration_id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error('[ExamRepository] Error creating school grade exam practice:', error);
        throw error;
      }

      return row as SchoolGradeExamPractice;
    } catch (error) {
      console.error('[ExamRepository] Error creating school grade exam practice:', error);
      throw error;
    }
  }

  /**
   * Update practice_configuration_id for all school_grade_exam_practice rows for an exam.
   */
  async updateExamPracticesConfiguration(
    schoolGradeExamId: string,
    practiceConfigurationId: string
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('school_grade_exam_practice')
        .update({
          practice_configuration_id: practiceConfigurationId,
          updated_at: new Date().toISOString(),
        })
        .eq('school_grade_exam_id', schoolGradeExamId);

      if (error) {
        console.error('[ExamRepository] Error updating exam practices configuration:', error);
        throw error;
      }
    } catch (error) {
      console.error('[ExamRepository] Error updating exam practices configuration:', error);
      throw error;
    }
  }

  /**
   * Get all exam topics for a specific subject exam
   */
  async getExamTopics(subjectExamId: string): Promise<SchoolGradeExamTopics[]> {
    try {
      const { data, error } = await supabase
        .from('school_grade_exam_topics')
        .select('*')
        .eq('school_grade_exam_id', subjectExamId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('[ExamRepository] Error retrieving exam topics:', error);
        return [];
      }

      return data as SchoolGradeExamTopics[];
    } catch (error) {
      console.error('[ExamRepository] Error retrieving exam topics:', error);
      return [];
    }
  }

  /**
   * Get exam topic by ID
   */
  async getExamTopic(examTopicId: string): Promise<SchoolGradeExamTopics | undefined> {
    try {
      const { data, error } = await supabase
        .from('school_grade_exam_topics')
        .select('*')
        .eq('id', examTopicId)
        .single();

      if (error) {
        console.error('[ExamRepository] Error retrieving exam topic:', error);
        return undefined;
      }

      return data as SchoolGradeExamTopics;
    } catch (error) {
      console.error('[ExamRepository] Error retrieving exam topic:', error);
      return undefined;
    }
  }

  /**
   * Get all exams for a school grade exam schedule
   */
  async getExamsBySchoolGradeExamSchedule(schoolGradeExamScheduleId: string): Promise<SchoolGradeExams[]> {
    try {
      const { data, error } = await supabase
        .from('school_grade_exams')
        .select('*')
        .eq('school_grade_exam_schedule_id', schoolGradeExamScheduleId)
        .order('date', { ascending: true });

      if (error) {
        console.error('[ExamRepository] Error retrieving exams by school grade:', error);
        return [];
      }

      return data as SchoolGradeExams[];
    } catch (error) {
      console.error('[ExamRepository] Error retrieving exams by school grade:', error);
      return [];
    }
  }

  /**
   * Get all exam schedules for a school grade
   */
  async getExamSchedulesBySchoolGrade(schoolGradeId: string): Promise<SchoolGradeExamSchedule[]> {
    try {
      const { data, error } = await supabase
        .from('school_grade_exam_schedule')
        .select('*')
        .eq('school_grade_id', schoolGradeId)
        .order('start_date', { ascending: true });

      if (error) {
        console.error('[ExamRepository] Error retrieving exam schedules by school grade:', error);
        return [];
      }

      return data as SchoolGradeExamSchedule[];
    } catch (error) {
      console.error('[ExamRepository] Error retrieving exam schedules by school grade:', error);
      return [];
    }
  }

  /**
   * Get subject exams for a specific subject
   */
  async getSubjectExamsBySubjectId(subjectId: string): Promise<SchoolGradeExams[]> {
    try {
      const { data, error } = await supabase
        .from('school_grade_exams')
        .select('*')
        .eq('school_grade_subject_id', subjectId)
        .order('date', { ascending: true });

      if (error) {
        console.error('[ExamRepository] Error retrieving subject exams by subject ID:', error);
        return [];
      }

      return data as SchoolGradeExams[];
    } catch (error) {
      console.error('[ExamRepository] Error retrieving subject exams by subject ID:', error);
      return [];
    }
  }

  /**
   * Get exam topics for a specific subject exam
   */
  async getExamTopicsBySubjectExamId(subjectExamId: string): Promise<SchoolGradeExamTopics[]> {
    try {
      const { data, error } = await supabase
        .from('school_grade_exam_topics')
        .select('*')
        .eq('school_grade_exam_id', subjectExamId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('[ExamRepository] Error retrieving exam topics by subject exam ID:', error);
        return [];
      }

      return data as SchoolGradeExamTopics[];
    } catch (error) {
      console.error('[ExamRepository] Error retrieving exam topics by subject exam ID:', error);
      return [];
    }
  }

  /**
   * Add exam topic for a teacher with ownership tracking
   */
  async addExamTopicForTeacher(teacherId: string, topicData: Partial<SchoolGradeExamTopics>): Promise<SchoolGradeExamTopics> {
    try {
      // Get teacher name for ownership tracking
      const { data: teacherProfile, error: profileError } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', teacherId)
        .single();

      if (profileError) {
        console.error('[ExamRepository] Error retrieving teacher profile:', profileError);
        throw new Error('Teacher profile not found');
      }

      const topicDataWithTeacher = {
        ...topicData,
        mapped_by_user_id: teacherId,
        mapped_by_name: teacherProfile.full_name || 'Unknown Teacher',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('school_grade_exam_topics')
        .insert(topicDataWithTeacher)
        .select()
        .single();

      if (error) {
        console.error('[ExamRepository] Error adding exam topic for teacher:', error);
        throw error;
      }

      return data as SchoolGradeExamTopics;
    } catch (error) {
      console.error('[ExamRepository] Error adding exam topic for teacher:', error);
      throw error;
    }
  }

  /**
   * Remove exam topic (with ownership validation)
   */
  async removeExamTopicForTeacher(teacherId: string, examTopicId: string): Promise<void> {
    try {
      // First verify the teacher owns this topic
      const { data: topic, error: fetchError } = await supabase
        .from('school_grade_exam_topics')
        .select('mapped_by_user_id')
        .eq('id', examTopicId)
        .single();

      if (fetchError) {
        console.error('[ExamRepository] Error fetching exam topic for ownership validation:', fetchError);
        throw new Error('Exam topic not found');
      }

      if (!topic) {
        throw new Error('Exam topic not found');
      }

      if (topic.mapped_by_user_id !== teacherId) {
        throw new Error('Teacher does not own this exam topic');
      }

      const { error } = await supabase
        .from('school_grade_exam_topics')
        .delete()
        .eq('id', examTopicId);

      if (error) {
        console.error('[ExamRepository] Error removing exam topic:', error);
        
          // Check if it's a foreign key constraint violation (topic is being used by students)
          if (error.code === '23503') {
            throw new Error('Cannot delete this topic because it is being used. Please contact an administrator if you need to remove it.');
          }
        
        throw error;
      }
    } catch (error) {
      console.error('[ExamRepository] Error removing exam topic for teacher:', error);
      throw error;
    }
  }

  /**
   * Create a new subject exam
   */
  async createSubjectExam(examData: Partial<SchoolGradeExams>): Promise<SchoolGradeExams> {
    try {
      const { data, error } = await supabase
        .from('school_grade_exams')
        .insert([{
          ...examData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('[ExamRepository] Error creating subject exam:', error);
        throw error;
      }

      return data as SchoolGradeExams;
    } catch (error) {
      console.error('[ExamRepository] Error creating subject exam:', error);
      throw error;
    }
  }

  /**
   * Update a subject exam
   */
  async updateSubjectExam(examId: string, examData: Partial<SchoolGradeExams>): Promise<SchoolGradeExams> {
    try {
      const { data, error } = await supabase
        .from('school_grade_exams')
        .update({
          ...examData,
          updated_at: new Date().toISOString()
        })
        .eq('id', examId)
        .select()
        .single();

      if (error) {
        console.error('[ExamRepository] Error updating subject exam:', error);
        throw error;
      }

      return data as SchoolGradeExams;
    } catch (error) {
      console.error('[ExamRepository] Error updating subject exam:', error);
      throw error;
    }
  }

  /**
   * Delete a subject exam
   */
  async deleteSubjectExam(examId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('school_grade_exams')
        .delete()
        .eq('id', examId);

      if (error) {
        console.error('[ExamRepository] Error deleting subject exam:', error);
        throw error;
      }
    } catch (error) {
      console.error('[ExamRepository] Error deleting subject exam:', error);
      throw error;
    }
  }
}

export const examRepository = new ExamRepositoryImpl(); 