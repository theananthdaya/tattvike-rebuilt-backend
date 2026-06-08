import { ExamConceptRepository } from '../interfaces/ExamConceptRepository';
import { StudentExamTopicConceptProgress } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of ExamConceptRepository
 * Handles all database operations related to exam topic concepts and their progress
 */
export class ExamConceptRepositoryImpl implements ExamConceptRepository {
  
  /**
   * Get concept progress for a specific concept in an exam subject topic mapped to an exam
   */
  async getExamTopicConceptProgress(
    userId: string,
    topicId: string,
    conceptId: string,
    examId: string
  ): Promise<StudentExamTopicConceptProgress | undefined> {
    try {
      // First get the exam topic ID from the subject topic ID
      const { data: examTopic, error: examTopicError } = await supabase
        .from('school_grade_exam_topics')
        .select('id')
        .eq('board_grade_subject_lesson_topic_id', topicId)
        .eq('school_grade_exam_id', examId)
        .single();

      if (examTopicError || !examTopic) {
        console.error('[ExamConceptRepository] Error retrieving exam topic:', examTopicError);
        return undefined;
      }

      const { data, error } = await supabase
        .from('student_exam_topic_concept_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('school_grade_exam_topic_id', examTopic.id)
        .eq('board_grade_subject_lesson_topic_concept_id', conceptId)
        .maybeSingle();

      if (error) {
        console.error('[ExamConceptRepository] Error retrieving exam concept progress:', error);
        return undefined;
      }

      return data as StudentExamTopicConceptProgress | undefined;
    } catch (error) {
      console.error('[ExamConceptRepository] Error retrieving exam concept progress:', error);
      return undefined;
    }
  }

  /**
   * Get all concept progress for an exam subject topic mapped to an exam
   */
  async getAllExamTopicConceptProgress(
    userId: string,
    topicId: string,
    examId: string
  ): Promise<StudentExamTopicConceptProgress[]> {
    try {
      // First get the exam topic ID from the subject topic ID
      const { data: examTopic, error: examTopicError } = await supabase
        .from('school_grade_exam_topics')
        .select('id')
        .eq('board_grade_subject_lesson_topic_id', topicId)
        .eq('school_grade_exam_id', examId)
        .single();

      if (examTopicError || !examTopic) {
        console.error('[ExamConceptRepository] Error retrieving exam topic:', examTopicError);
        return [];
      }

      const { data, error } = await supabase
        .from('student_exam_topic_concept_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('school_grade_exam_topic_id', examTopic.id);

      if (error) {
        console.error('[ExamConceptRepository] Error retrieving all exam concept progress:', error);
        return [];
      }

      return data as StudentExamTopicConceptProgress[];
    } catch (error) {
      console.error('[ExamConceptRepository] Error retrieving all exam concept progress:', error);
      return [];
    }
  }

  /**
   * Update concept progress for an exam subject topic mapped to an exam
   */
  async updateExamTopicConceptProgress(
    userId: string,
    topicId: string,
    conceptId: string,
    examId: string,
    isReviewed: boolean
  ): Promise<StudentExamTopicConceptProgress> {
    try {
      // First get the exam topic ID from the subject topic ID
      const { data: examTopic, error: examTopicError } = await supabase
        .from('school_grade_exam_topics')
        .select('id')
        .eq('board_grade_subject_lesson_topic_id', topicId)
        .eq('school_grade_exam_id', examId)
        .single();

      if (examTopicError || !examTopic) {
        console.error('[ExamConceptRepository] Error retrieving exam topic:', examTopicError);
        throw new Error('Exam topic not found');
      }

      const now = new Date().toISOString();
      const progressData: Partial<StudentExamTopicConceptProgress> = {
        user_id: userId,
        school_grade_exam_topic_id: examTopic.id,
        board_grade_subject_lesson_topic_concept_id: conceptId,
        is_reviewed: isReviewed,
        reviewed_at: isReviewed ? now : null,
        updated_at: now
      };

      const { data, error } = await supabase
        .from('student_exam_topic_concept_progress')
        .upsert(progressData, {
          onConflict: 'user_id,school_grade_exam_topic_id,board_grade_subject_lesson_topic_concept_id'
        })
        .select()
        .single();

      if (error) {
        console.error('[ExamConceptRepository] Error updating exam concept progress:', error);
        throw error;
      }

      return data as StudentExamTopicConceptProgress;
    } catch (error) {
      console.error('[ExamConceptRepository] Error updating exam concept progress:', error);
      throw error;
    }
  }
}

export const examConceptRepository = new ExamConceptRepositoryImpl();