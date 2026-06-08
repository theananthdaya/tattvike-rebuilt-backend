import { BoardGradeSubjectTopicQuestions, StudentTopicPractice, StudentTopicPracticeAnswers, QuestionCategory } from '@/lib/types/dataModels';
import { UIPracticeConfiguration } from '@/lib/types/uiModels';
import { mapDbPracticeConfigurationToUIPracticeConfiguration } from '@/lib/utils/dataMappers';
import { UiQuestionCategory, UiQuestionWithCategory } from '@/lib/types/uiModels';
import { topicRepository } from '@/repositories/implementations/TopicRepositoryImpl';
import { questionCategoryRepository } from '@/repositories/implementations/QuestionCategoryRepositoryImpl';

import { questionRepository } from '@/repositories/implementations/QuestionRepositoryImpl';

// Get practice configuration for a topic
export const getTopicPracticeConfiguration = async (topicId: string): Promise<UIPracticeConfiguration | null> => {
  const config = await topicRepository.getTopicPracticeConfiguration(topicId);
  if (!config) {
    return null;
  }
  return mapDbPracticeConfigurationToUIPracticeConfiguration(config);
};

// Get questions for a topic with category information
export const getQuestionsForTopic = async (topicId: string): Promise<BoardGradeSubjectTopicQuestions[]> => {
  return questionRepository.getQuestionsByTopicId(topicId);
};

// Get questions for a topic with full category details
export const getQuestionsForTopicWithCategories = async (topicId: string): Promise<UiQuestionWithCategory[]> => {
  try {
    // Get questions
    const questions = await questionRepository.getQuestionsByTopicId(topicId);
    
    // Get all categories for efficient lookup
    const categories = await questionCategoryRepository.getAllCategories();
    const categoryMap = new Map(categories.map(cat => [cat.value, cat]));
    
    // Transform questions to include category information
    const questionsWithCategories: UiQuestionWithCategory[] = questions.map(question => {
      const category = question.question_category ? categoryMap.get(question.question_category) : null;
      
      return {
        id: question.id,
        text: question.text,
        image: question.image || undefined,
        type: question.type as 'mcq' | 'text',
        options: Array.isArray(question.options) ? question.options : undefined,
        correctOption: question.correct_option || undefined,
        correctAnswer: question.correct_answer || undefined,
        explanation: question.explanation || undefined,
        markCategory: question.mark_category,
        topicId: question.board_grade_subject_lesson_topic_id || '',
        topicName: '', // Would need to be fetched separately
        category: category ? {
          value: category.value,
          description: category.description,
          color: category.color,
          icon: category.icon
        } : {
          value: 'unknown',
          description: 'Unknown category',
          color: '#6B7280',
          icon: 'help-circle'
        }
      };
    });
    
    return questionsWithCategories;
  } catch (error) {
    console.error('[getQuestionsForTopicWithCategories] Error:', error);
    throw error;
  }
};

// Get questions by category for a topic
export const getQuestionsByCategory = async (topicId: string, category: string): Promise<UiQuestionWithCategory[]> => {
  try {
    const questions = await questionCategoryRepository.getQuestionsByCategory(topicId, category);
    const categoryData = await questionCategoryRepository.getCategoryByValue(category);
    
    if (!categoryData) {
      throw new Error(`Category ${category} not found`);
    }
    
    return questions.map(question => ({
      id: question.id,
      text: question.text,
      image: question.image || undefined,
      type: question.type as 'mcq' | 'text',
      options: Array.isArray(question.options) ? question.options : undefined,
      correctOption: question.correct_option || undefined,
      correctAnswer: question.correct_answer || undefined,
      explanation: question.explanation || undefined,
      markCategory: question.mark_category,
      topicId: question.board_grade_subject_lesson_topic_id || '',
      topicName: '', // Would need to be fetched separately
      category: {
        value: categoryData.value,
        description: categoryData.description,
        color: categoryData.color,
        icon: categoryData.icon
      }
    }));
  } catch (error) {
    console.error('[getQuestionsByCategory] Error:', error);
    throw error;
  }
};

// Record a practice attempt
export const recordTopicPractice = async (
  userId: string,
  topicId: string,
  attempt: number,
  questionCount: number,
  totalMarks: number,
  correctAnswers: number,
  marksObtained: number
): Promise<StudentTopicPractice> => {
  return topicRepository.recordTopicPractice(
    userId,
    topicId,
    attempt,
    questionCount,
    totalMarks,
    correctAnswers,
    marksObtained
  );
};

// Get practice attempts for a topic

export async function getTopicPracticeAttempts(userId: string, topicId: string): Promise<StudentTopicPractice[]> {
  // Include user_id in the returned object to match the StudentTopicPractice type
  return [
    {
      id: 'practice-1',
      user_id: userId,
      board_grade_subject_lesson_topic_id: topicId,
      attempt: 1,
      no_of_questions: 5,
      total_marks: 10,
      results: 4,
      marks: 8,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ] as StudentTopicPractice[];
}

export const recordTopicPracticeAnswers = async (
  practiceId: string,
  answers: Array<{
    questionId: string;
    textAnswer?: string;
    optionAnswer?: number;
    isCorrect: "Correct" | "Partial" | "Wrong";
    explanation?: string;
    suggestedTopicId?: string;
    marks: number;
  }>
): Promise<StudentTopicPracticeAnswers[]> => {
  return topicRepository.recordTopicPracticeAnswers(practiceId, answers);
};

/**
 * Generate topic practice questions based on practice configuration
 * Selects questions according to mark category requirements, maintains randomization,
 * and handles question variations (one variation per base question)
 * @param topicId - The ID of the topic
 * @param previouslyUsedQuestionIds - Optional array of question IDs used in previous practice sessions
 * @param enableCategoryFilter - Whether to apply category filtering
 * @param selectedCategories - Array of category values to filter by (if enableCategoryFilter is true)
 * @returns Array of questions with categories for practice
 * @throws Error if practice configuration is not found
 */
export const generateTopicPracticeQuestions = async (
  topicId: string,
  previouslyUsedQuestionIds?: string[],
  enableCategoryFilter?: boolean,
  selectedCategories?: string[]
): Promise<UiQuestionWithCategory[]> => {
  try {
    // 1. Fetch practice configuration for topic
    const practiceConfig = await topicRepository.getTopicPracticeConfiguration(topicId);
    
    if (!practiceConfig) {
      throw new Error('Practice configuration not found. Please ask your teacher to set up practice questions for this topic.');
    }

    // 2. Fetch all questions for the topic
    const allQuestions = await questionRepository.getQuestionsByTopicId(topicId);
    
    if (allQuestions.length === 0) {
      return [];
    }

    // 3. Get all categories for efficient lookup
    const categories = await questionCategoryRepository.getAllCategories();
    const categoryMap = new Map(categories.map(cat => [cat.value, cat]));

    // 4. Transform questions to include category information
    let questionsWithCategories: UiQuestionWithCategory[] = allQuestions.map(question => {
      const category = question.question_category ? categoryMap.get(question.question_category) : null;
      
      return {
        id: question.id,
        text: question.text,
        image: question.image || undefined,
        type: question.type as 'mcq' | 'text',
        options: Array.isArray(question.options) ? question.options : undefined,
        correctOption: question.correct_option || undefined,
        correctAnswer: question.correct_answer || undefined,
        explanation: question.explanation || undefined,
        markCategory: question.mark_category,
        topicId: question.board_grade_subject_lesson_topic_id || '',
        topicName: '',
        baseQuestionId: question.base_question_id || undefined,
        category: category ? {
          value: category.value,
          description: category.description,
          color: category.color,
          icon: category.icon
        } : {
          value: 'unknown',
          description: 'Unknown category',
          color: '#6B7280',
          icon: 'help-circle'
        }
      };
    });

    // 5. Apply category filtering if enabled
    if (enableCategoryFilter && selectedCategories && selectedCategories.length > 0) {
      questionsWithCategories = questionsWithCategories.filter(q => 
        selectedCategories.includes(q.category.value)
      );
    }

    // 6. Group questions by mark category
    const questionsByCategory: { [key: number]: UiQuestionWithCategory[] } = {};
    questionsWithCategories.forEach(question => {
      if (!questionsByCategory[question.markCategory]) {
        questionsByCategory[question.markCategory] = [];
      }
      questionsByCategory[question.markCategory].push(question);
    });

    // 7. Select questions based on configuration, avoiding multiple variations
    const selectedQuestions: UiQuestionWithCategory[] = [];
    const selectedBaseQuestionIds = new Set<string>();
    const usedIds = new Set(previouslyUsedQuestionIds || []);

    // Define mark category mapping
    const markCategoryConfig: { [key: number]: number } = {
      1: practiceConfig.no_of_1mark_questions,
      2: practiceConfig.no_of_2mark_questions,
      5: practiceConfig.no_of_5mark_questions,
      10: practiceConfig.no_of_10mark_questions,
      15: practiceConfig.no_of_15mark_questions
    };

    // Process each mark category
    Object.entries(markCategoryConfig).forEach(([categoryStr, requiredCount]) => {
      const category = parseInt(categoryStr);
      const categoryQuestions = questionsByCategory[category] || [];

      if (requiredCount <= 0 || categoryQuestions.length === 0) {
        return;
      }

      // Group questions by base question ID
      const questionsByBase: { [baseId: string]: UiQuestionWithCategory[] } = {};
      categoryQuestions.forEach(question => {
        const baseId = question.baseQuestionId || question.id;
        if (!questionsByBase[baseId]) {
          questionsByBase[baseId] = [];
        }
        questionsByBase[baseId].push(question);
      });

      // Select one variation per base question, preferring unused variations
      const availableQuestions: UiQuestionWithCategory[] = [];
      Object.values(questionsByBase).forEach(group => {
        // Skip if base question is already selected
        const baseId = group[0].baseQuestionId || group[0].id;
        if (selectedBaseQuestionIds.has(baseId)) {
          return;
        }

        // Separate unused and used questions
        const unused = group.filter(q => !usedIds.has(q.id));
        const used = group.filter(q => usedIds.has(q.id));

        // Prefer unused variations, fallback to used if none available
        const candidates = unused.length > 0 ? unused : used;

        if (candidates.length > 0) {
          // Randomly select from candidates
          const selectedQuestion = candidates[Math.floor(Math.random() * candidates.length)];
          availableQuestions.push(selectedQuestion);
        }
      });

      // Randomly select up to required count
      const shuffled = [...availableQuestions].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, Math.min(requiredCount, shuffled.length));

      // Track selected base questions
      selected.forEach(q => {
        const baseId = q.baseQuestionId || q.id;
        selectedBaseQuestionIds.add(baseId);
      });

      selectedQuestions.push(...selected);

      // Log warning if insufficient questions
      if (selected.length < requiredCount) {
        console.warn(`[generateTopicPracticeQuestions] Insufficient questions for ${category}-mark category. Required: ${requiredCount}, Selected: ${selected.length}`);
      }
    });

    // 8. Shuffle final selection to randomize order
    return selectedQuestions.sort(() => 0.5 - Math.random());
  } catch (error) {
    console.error('[generateTopicPracticeQuestions] Error:', error);
    throw error;
  }
};
