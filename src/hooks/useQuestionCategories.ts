import { useQuery } from '@tanstack/react-query';
import { questionCategoryRepository } from '@/repositories/implementations/QuestionCategoryRepositoryImpl';
import { QuestionCategory, QuestionCategoryWithStats } from '@/lib/types/dataModels';
import { UiQuestionCategory } from '@/lib/types/uiModels';

export function useQuestionCategories() {
  const { data: categories = [], isLoading, error } = useQuery({
    queryKey: ['question-categories'],
    queryFn: () => questionCategoryRepository.getAllCategories(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const getCategoryByValue = (value: string): QuestionCategory | undefined => {
    return categories.find(cat => cat.value === value);
  };

  const getCategoryColor = (value: string): string => {
    const category = getCategoryByValue(value);
    return category?.color || '#6B7280';
  };

  const getCategoryIcon = (value: string): string => {
    const category = getCategoryByValue(value);
    return category?.icon || 'help-circle';
  };

  const getCategoryDescription = (value: string): string => {
    const category = getCategoryByValue(value);
    return category?.description || 'Unknown category';
  };

  const toUiCategory = (value: string): UiQuestionCategory => {
    const category = getCategoryByValue(value);
    return category ? {
      value: category.value,
      description: category.description,
      color: category.color,
      icon: category.icon
    } : {
      value: 'unknown',
      description: 'Unknown category',
      color: '#6B7280',
      icon: 'help-circle'
    };
  };

  return {
    categories,
    isLoading,
    error,
    getCategoryByValue,
    getCategoryColor,
    getCategoryIcon,
    getCategoryDescription,
    toUiCategory
  };
}

export function useQuestionCategoryStats(topicId?: string) {
  const { data: stats = [], isLoading, error } = useQuery({
    queryKey: ['question-category-stats', topicId],
    queryFn: () => topicId ? questionCategoryRepository.getCategoryStatsForTopic(topicId) : Promise.resolve([]),
    enabled: !!topicId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    stats,
    isLoading,
    error
  };
} 