import { QuestionCategory, QuestionCategoryWithStats } from '@/lib/types/dataModels';

export interface QuestionCategoryRepository {
  // Get all question categories
  getAllCategories(): Promise<QuestionCategory[]>;
  
  // Get category by value
  getCategoryByValue(value: string): Promise<QuestionCategory | null>;
  
  // Get category statistics for a topic
  getCategoryStatsForTopic(topicId: string): Promise<QuestionCategoryWithStats[]>;
  
  // Get category statistics for an exam
  getCategoryStatsForExam(examId: string): Promise<QuestionCategoryWithStats[]>;
  
  // Get questions by category for a topic
  getQuestionsByCategory(topicId: string, category: string): Promise<any[]>;
} 