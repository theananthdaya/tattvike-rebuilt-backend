import { ExamTopicRepository } from '../interfaces/ExamTopicRepository';
import { StudentExamTopicProgress, ExamTopicStatusType } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of ExamTopicRepository
 * Handles all database operations related to student exam topic progress
 */
export class ExamTopicRepositoryImpl implements ExamTopicRepository {
  
  /**
   * Get exam topic progress for a specific user and exam topic
   */
  async getExamTopicProgress(
    userId: string, 
    examTopicId: string
  ): Promise<StudentExamTopicProgress | undefined> {
    try {
      const { data, error } = await supabase
        .from('student_exam_topic_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('school_grade_exam_topic_id', examTopicId)
        .single();

      if (error) {
        console.error('[ExamTopicRepository] Error retrieving exam topic progress:', error);
        return undefined;
      }

      return data as StudentExamTopicProgress;
    } catch (error) {
      console.error('[ExamTopicRepository] Error retrieving exam topic progress:', error);
      return undefined;
    }
  }

  /**
   * Get all exam topic progress for a user and exam
   */
  async getAllExamTopicProgress(
    userId: string, 
    examId: string
  ): Promise<StudentExamTopicProgress[]> {
    try {
      // First get all exam topics for this exam
      const { data: examTopics, error: examTopicsError } = await supabase
        .from('school_grade_exam_topics')
        .select('id')
        .eq('school_grade_exam_id', examId);

      if (examTopicsError) {
        console.error('[ExamTopicRepository] Error retrieving exam topics:', examTopicsError);
        return [];
      }

      if (!examTopics || examTopics.length === 0) {
        return [];
      }

      const examTopicIds = examTopics.map(topic => topic.id);

      // Get progress for all these exam topics
      const { data, error } = await supabase
        .from('student_exam_topic_progress')
        .select('*')
        .eq('user_id', userId)
        .in('school_grade_exam_topic_id', examTopicIds);

      if (error) {
        console.error('[ExamTopicRepository] Error retrieving all exam topic progress:', error);
        return [];
      }

      return data as StudentExamTopicProgress[];
    } catch (error) {
      console.error('[ExamTopicRepository] Error retrieving all exam topic progress:', error);
      return [];
    }
  }

  /**
   * Update exam topic progress for a specific user and exam topic
   */
  async updateExamTopicProgress(
    userId: string,
    examTopicId: string,
    status: ExamTopicStatusType
  ): Promise<StudentExamTopicProgress> {
    try {
      const now = new Date().toISOString();
      const progressData: Partial<StudentExamTopicProgress> = {
        user_id: userId,
        school_grade_exam_topic_id: examTopicId,
        status,
        updated_at: now
      };

      const { data, error } = await supabase
        .from('student_exam_topic_progress')
        .upsert(progressData, {
          onConflict: 'user_id,school_grade_exam_topic_id'
        })
        .select()
        .single();

      if (error) {
        console.error('[ExamTopicRepository] Error updating exam topic progress:', error);
        throw error;
      }

      return data as StudentExamTopicProgress;
    } catch (error) {
      console.error('[ExamTopicRepository] Error updating exam topic progress:', error);
      throw error;
    }
  }

  /**
   * Create exam topic progress for a specific user and exam topic if it doesn't exist
   */
  async createExamTopicProgress(
    userId: string,
    examTopicId: string,
    status: ExamTopicStatusType
  ): Promise<StudentExamTopicProgress> {
    try {
      const now = new Date().toISOString();
      const progressData: Partial<StudentExamTopicProgress> = {
        user_id: userId,
        school_grade_exam_topic_id: examTopicId,
        status,
        created_at: now,
        updated_at: now
      };

      const { data, error } = await supabase
        .from('student_exam_topic_progress')
        .insert(progressData)
        .select()
        .single();

      if (error) {
        console.error('[ExamTopicRepository] Error creating exam topic progress:', error);
        throw error;
      }

      return data as StudentExamTopicProgress;
    } catch (error) {
      console.error('[ExamTopicRepository] Error creating exam topic progress:', error);
      throw error;
    }
  }

  /**
   * Check if all topics for an exam are revised for a specific user and exam
   */
  async areAllExamTopicsRevised(
    userId: string,
    examId: string
  ): Promise<boolean> {
    try {
      const allProgress = await this.getAllExamTopicProgress(userId, examId);
      
      if (allProgress.length === 0) {
        return false; // No topics means not revised
      }

      // Check if all topics are marked as revised
      return allProgress.every(progress => progress.status === 'Revised');
    } catch (error) {
      console.error('[ExamTopicRepository] Error checking if all topics are revised:', error);
      return false;
    }
  }
}

export const examTopicRepository = new ExamTopicRepositoryImpl(); 