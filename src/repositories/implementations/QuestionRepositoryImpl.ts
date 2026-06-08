import { supabase } from '@/lib/supabase';
import { QuestionRepository } from '../interfaces/QuestionRepository';
import { BoardGradeSubjectTopicQuestions } from '@/lib/types/dataModels';
import { topicRepository } from './TopicRepositoryImpl';

/**
 * Implementation of QuestionRepository
 * Handles all database operations related to questions
 */
export class QuestionRepositoryImpl implements QuestionRepository {
  /**
   * Get all questions for a topic
   */
  async getQuestionsByTopicId(topicId: string): Promise<BoardGradeSubjectTopicQuestions[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_topic_questions')
        .select('*')
        .eq('board_grade_subject_lesson_topic_id', topicId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[QuestionRepository] Error retrieving questions by topic ID:', error);
        return [];
      }

      return data as BoardGradeSubjectTopicQuestions[];
    } catch (error) {
      console.error('[QuestionRepository] Error retrieving questions by topic ID:', error);
      return [];
    }
  }

  /**
   * Get all questions for a subject (across all topics)
   */
  async getQuestionsBySubjectId(subjectId: string): Promise<BoardGradeSubjectTopicQuestions[]> {
    try {
      // Get all topics for this subject
      const topics = await topicRepository.getTopicsByBoardSubjectId(subjectId);
      if (topics.length === 0) {
        return [];
      }

      // Get questions for each topic using this repository's method for consistency
      const allQuestions: BoardGradeSubjectTopicQuestions[] = [];
      for (const topic of topics) {
        const topicQuestions = await this.getQuestionsByTopicId(topic.id);
        allQuestions.push(...topicQuestions);
      }

      return allQuestions;
    } catch (error) {
      console.error('[QuestionRepository] Error retrieving questions by subject ID:', error);
      return [];
    }
  }

  /**
   * Get question by ID
   */
  async getQuestionById(questionId: string): Promise<BoardGradeSubjectTopicQuestions | null> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_topic_questions')
        .select('*')
        .eq('id', questionId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[QuestionRepository] Error retrieving question by ID:', error);
        return null;
      }

      return data as BoardGradeSubjectTopicQuestions;
    } catch (error) {
      console.error('[QuestionRepository] Error retrieving question by ID:', error);
      return null;
    }
  }

  /**
   * Create a new question
   */
  async createQuestion(data: Partial<BoardGradeSubjectTopicQuestions>): Promise<BoardGradeSubjectTopicQuestions> {
    try {
      const { data: question, error } = await supabase
        .from('board_grade_subject_topic_questions')
        .insert({
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('[QuestionRepository] Error creating question:', error);
        throw error;
      }

      return question as BoardGradeSubjectTopicQuestions;
    } catch (error) {
      console.error('[QuestionRepository] Error creating question:', error);
      throw error;
    }
  }

  /**
   * Update a question
   */
  async updateQuestion(id: string, data: Partial<BoardGradeSubjectTopicQuestions>): Promise<BoardGradeSubjectTopicQuestions> {
    try {
      const { data: question, error } = await supabase
        .from('board_grade_subject_topic_questions')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[QuestionRepository] Error updating question:', error);
        throw error;
      }

      return question as BoardGradeSubjectTopicQuestions;
    } catch (error) {
      console.error('[QuestionRepository] Error updating question:', error);
      throw error;
    }
  }

  /**
   * Delete a question
   */
  async deleteQuestion(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('board_grade_subject_topic_questions')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('[QuestionRepository] Error deleting question:', error);
        throw error;
      }
    } catch (error) {
      console.error('[QuestionRepository] Error deleting question:', error);
      throw error;
    }
  }

  /**
   * Get only base questions for a topic (exclude variations)
   */
  async getBaseQuestionsByTopicId(topicId: string): Promise<BoardGradeSubjectTopicQuestions[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_topic_questions')
        .select('*')
        .eq('board_grade_subject_lesson_topic_id', topicId)
        .is('base_question_id', null) // Only base questions
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[QuestionRepository] Error retrieving base questions by topic ID:', error);
        return [];
      }

      return data as BoardGradeSubjectTopicQuestions[];
    } catch (error) {
      console.error('[QuestionRepository] Error retrieving base questions by topic ID:', error);
      return [];
    }
  }

  /**
   * Get all variations of a base question
   */
  async getQuestionVariations(baseQuestionId: string): Promise<BoardGradeSubjectTopicQuestions[]> {
    try {
      const { data, error } = await supabase
        .from('board_grade_subject_topic_questions')
        .select('*')
        .eq('base_question_id', baseQuestionId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[QuestionRepository] Error retrieving question variations:', error);
        return [];
      }

      return data as BoardGradeSubjectTopicQuestions[];
    } catch (error) {
      console.error('[QuestionRepository] Error retrieving question variations:', error);
      return [];
    }
  }

  /**
   * Get base question for a variation (or return self if it's a base)
   */
  async getBaseQuestion(questionId: string): Promise<BoardGradeSubjectTopicQuestions | null> {
    try {
      const question = await this.getQuestionById(questionId);
      if (!question) return null;
      
      // If it's already a base question, return it
      if (!question.base_question_id) {
        return question;
      }
      
      // Otherwise, get the base question
      return await this.getQuestionById(question.base_question_id);
    } catch (error) {
      console.error('[QuestionRepository] Error retrieving base question:', error);
      return null;
    }
  }
}

// Singleton export
export const questionRepository = new QuestionRepositoryImpl();

