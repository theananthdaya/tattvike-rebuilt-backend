import { QuestionCategoryRepository } from '../interfaces/QuestionCategoryRepository';
import { QuestionCategory, QuestionCategoryWithStats } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

export class QuestionCategoryRepositoryImpl implements QuestionCategoryRepository {
  
  async getAllCategories(): Promise<QuestionCategory[]> {
    const { data, error } = await supabase
      .from('question_categories')
      .select('*')
      .order('value');
    
    if (error) {
      console.error('[QuestionCategoryRepository] Error fetching categories:', error);
      throw error;
    }
    
    return data || [];
  }
  
  async getCategoryByValue(value: string): Promise<QuestionCategory | null> {
    const { data, error } = await supabase
      .from('question_categories')
      .select('*')
      .eq('value', value)
      .single();
    
    if (error) {
      console.error('[QuestionCategoryRepository] Error fetching category:', error);
      return null;
    }
    
    return data;
  }
  
  async getCategoryStatsForTopic(topicId: string): Promise<QuestionCategoryWithStats[]> {
    const { data, error } = await supabase
      .from('question_categories_summary')
      .select('*')
      .eq('topic_id', topicId);
    
    if (error) {
      console.error('[QuestionCategoryRepository] Error fetching topic stats:', error);
      return [];
    }
    
    return data || [];
  }
  
  async getCategoryStatsForExam(examId: string): Promise<QuestionCategoryWithStats[]> {
    // This would need to be implemented based on exam structure
    // For now, return empty array
    return [];
  }
  
  async getQuestionsByCategory(topicId: string, category: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('board_grade_subject_topic_questions')
      .select(`
        *,
        question_categories!inner(*)
      `)
      .eq('board_grade_subject_lesson_topic_id', topicId)
      .eq('question_category', category);
    
    if (error) {
      console.error('[QuestionCategoryRepository] Error fetching questions by category:', error);
      return [];
    }
    
    return data || [];
  }
}

export const questionCategoryRepository = new QuestionCategoryRepositoryImpl(); 