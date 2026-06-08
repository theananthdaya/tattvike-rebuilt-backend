import { ConceptRepository } from '../interfaces/ConceptRepository';
import { StudentTopicConceptProgress, BoardGradeSubjectLessonTopicConcepts } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of ConceptRepository
 * Handles all database operations related to topic concepts and their progress
 */
export class ConceptRepositoryImpl implements ConceptRepository {
  /**
   * Get all concepts for a topic
   */
  async getTopicConcepts(
    topicId: string
  ): Promise<BoardGradeSubjectLessonTopicConcepts[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_lesson_topic_concepts')
        .select('*')
        .eq('board_grade_subject_lesson_topic_id', topicId)
        .neq('status', 'deleted')
        .order('order_number', { ascending: true });

      if (error) {
        console.error('[ConceptRepository] Error retrieving topic concepts:', error);
        return [];
      }

      return data as BoardGradeSubjectLessonTopicConcepts[];
    } catch (error) {
      console.error('[ConceptRepository] Error retrieving topic concepts:', error);
      return [];
    }
  }

  /**
   * Get concept progress for a specific concept
   */
  async getConceptProgress(
    userId: string,
    topicId: string,
    conceptId: string
  ): Promise<StudentTopicConceptProgress | undefined> {
    try {
      const { data, error } = await supabase
        .from('student_topic_concept_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('board_grade_subject_lesson_topic_id', topicId)
        .eq('board_grade_subject_lesson_topic_concept_id', conceptId)
        .maybeSingle();

      if (error) {
        console.error('[ConceptRepository] Error retrieving concept progress:', error);
        return undefined;
      }

      return data as StudentTopicConceptProgress | undefined;
    } catch (error) {
      console.error('[ConceptRepository] Error retrieving concept progress:', error);
      return undefined;
    }
  }

  /**
   * Get all concept progress for a topic
   */
  async getAllConceptProgress(
    userId: string,
    topicId: string
  ): Promise<StudentTopicConceptProgress[]> {
    try {
      const { data, error } = await supabase
        .from('student_topic_concept_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('board_grade_subject_lesson_topic_id', topicId);

      if (error) {
        console.error('[ConceptRepository] Error retrieving all concept progress:', error);
        return [];
      }

      return data as StudentTopicConceptProgress[];
    } catch (error) {
      console.error('[ConceptRepository] Error retrieving all concept progress:', error);
      return [];
    }
  }

  /**
   * Update concept progress
   */
  async updateConceptProgress(
    userId: string,
    topicId: string,
    conceptId: string,
    isReviewed: boolean
  ): Promise<StudentTopicConceptProgress> {
    try {
      const now = new Date().toISOString();
      const progressData: Partial<StudentTopicConceptProgress> = {
        user_id: userId,
        board_grade_subject_lesson_topic_id: topicId,
        board_grade_subject_lesson_topic_concept_id: conceptId,
        is_reviewed: isReviewed,
        reviewed_at: isReviewed ? now : null,
        updated_at: now
      };

      const { data, error } = await supabase
        .from('student_topic_concept_progress')
        .upsert(progressData, {
          onConflict: 'user_id,board_grade_subject_lesson_topic_id, board_grade_subject_lesson_topic_concept_id'
        })
        .select()
        .single();

      if (error) {
        console.error('[ConceptRepository] Error updating concept progress:', error);
        throw error;
      }

      return data as StudentTopicConceptProgress;
    } catch (error) {
      console.error('[ConceptRepository] Error updating concept progress:', error);
      throw error;
    }
  }

  /**
   * Get a concept by ID
   */
  async getConceptById(id: string): Promise<BoardGradeSubjectLessonTopicConcepts | null> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_lesson_topic_concepts')
        .select('*')
        .eq('id', id)
        .neq('status', 'deleted')
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[ConceptRepository] Error retrieving concept by ID:', error);
        return null;
      }

      return data as BoardGradeSubjectLessonTopicConcepts;
    } catch (error) {
      console.error('[ConceptRepository] Error retrieving concept by ID:', error);
      return null;
    }
  }

  /**
   * Create a new concept
   */
  async createConcept(data: Partial<BoardGradeSubjectLessonTopicConcepts>): Promise<BoardGradeSubjectLessonTopicConcepts> {
    try {
      const { data: concept, error } = await supabase
        .from('board_grade_subject_lesson_topic_concepts')
        .insert({
          ...data,
          status: data.status || 'active',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('[ConceptRepository] Error creating concept:', error);
        throw error;
      }

      return concept as BoardGradeSubjectLessonTopicConcepts;
    } catch (error) {
      console.error('[ConceptRepository] Error creating concept:', error);
      throw error;
    }
  }

  /**
   * Update a concept
   */
  async updateConcept(id: string, data: Partial<BoardGradeSubjectLessonTopicConcepts>): Promise<BoardGradeSubjectLessonTopicConcepts> {
    try {
      const { data: concept, error } = await supabase
        .from('board_grade_subject_lesson_topic_concepts')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[ConceptRepository] Error updating concept:', error);
        throw error;
      }

      return concept as BoardGradeSubjectLessonTopicConcepts;
    } catch (error) {
      console.error('[ConceptRepository] Error updating concept:', error);
      throw error;
    }
  }

  /**
   * Soft delete a concept (set status='deleted')
   */
  async deleteConcept(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('board_grade_subject_lesson_topic_concepts')
        .update({
          status: 'deleted',
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) {
        console.error('[ConceptRepository] Error deleting concept:', error);
        throw error;
      }
    } catch (error) {
      console.error('[ConceptRepository] Error deleting concept:', error);
      throw error;
    }
  }
}

export const conceptRepository = new ConceptRepositoryImpl();