import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  getAllLanguages,
  getLanguageById,
  getLanguageByCode,
  createLanguage,
  updateLanguage,
  deleteLanguage,
  getDefaultLanguage,
  getActiveLanguages,
  getLanguagesWithAISupport,
  getAllLanguageSummaries,
  getLanguageSummary
} from '@/services/languageManagementService';
import { UILanguageCreateRequest, UILanguageUpdateRequest } from '@/lib/types/uiModels';

/**
 * Hook for managing languages
 * Provides React Query integration for language CRUD operations
 */
export function useLanguageManagement() {
  const queryClient = useQueryClient();

  // Get all languages
  const { 
    data: languages = [], 
    isLoading: isLoadingLanguages, 
    error: languagesError,
    refetch: refetchLanguages
  } = useQuery({
    queryKey: ['languages'],
    queryFn: getAllLanguages,
  });

  // Get all language summaries
  const { 
    data: languageSummaries = [], 
    isLoading: isLoadingLanguageSummaries, 
    error: languageSummariesError
  } = useQuery({
    queryKey: ['language-summaries'],
    queryFn: getAllLanguageSummaries,
  });

  // Get default language
  const { 
    data: defaultLanguage, 
    isLoading: isLoadingDefaultLanguage, 
    error: defaultLanguageError
  } = useQuery({
    queryKey: ['default-language'],
    queryFn: getDefaultLanguage,
  });

  // Get active languages
  const { 
    data: activeLanguages = [], 
    isLoading: isLoadingActiveLanguages, 
    error: activeLanguagesError
  } = useQuery({
    queryKey: ['active-languages'],
    queryFn: getActiveLanguages,
  });

  // Get languages with AI support
  const { 
    data: languagesWithAISupport = [], 
    isLoading: isLoadingLanguagesWithAISupport, 
    error: languagesWithAISupportError
  } = useQuery({
    queryKey: ['languages-with-ai-support'],
    queryFn: getLanguagesWithAISupport,
  });

  // Create language mutation
  const createLanguageMutation = useMutation({
    mutationFn: (request: UILanguageCreateRequest) => createLanguage(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['languages'] });
      queryClient.invalidateQueries({ queryKey: ['language-summaries'] });
      queryClient.invalidateQueries({ queryKey: ['default-language'] });
      queryClient.invalidateQueries({ queryKey: ['active-languages'] });
      queryClient.invalidateQueries({ queryKey: ['languages-with-ai-support'] });
      toast.success('Language created successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to create language:', error);
      toast.error(`Failed to create language: ${error.message}`);
    }
  });

  // Update language mutation
  const updateLanguageMutation = useMutation({
    mutationFn: ({ languageId, request }: { languageId: string; request: UILanguageUpdateRequest }) => 
      updateLanguage(languageId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['languages'] });
      queryClient.invalidateQueries({ queryKey: ['language-summaries'] });
      queryClient.invalidateQueries({ queryKey: ['default-language'] });
      queryClient.invalidateQueries({ queryKey: ['active-languages'] });
      queryClient.invalidateQueries({ queryKey: ['languages-with-ai-support'] });
      toast.success('Language updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update language:', error);
      toast.error(`Failed to update language: ${error.message}`);
    }
  });

  // Delete language mutation
  const deleteLanguageMutation = useMutation({
    mutationFn: deleteLanguage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['languages'] });
      queryClient.invalidateQueries({ queryKey: ['language-summaries'] });
      queryClient.invalidateQueries({ queryKey: ['default-language'] });
      queryClient.invalidateQueries({ queryKey: ['active-languages'] });
      queryClient.invalidateQueries({ queryKey: ['languages-with-ai-support'] });
      toast.success('Language deleted successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to delete language:', error);
      toast.error(`Failed to delete language: ${error.message}`);
    }
  });

  return {
    // Data
    languages,
    languageSummaries,
    defaultLanguage,
    activeLanguages,
    languagesWithAISupport,
    
    // Loading states
    isLoadingLanguages,
    isLoadingLanguageSummaries,
    isLoadingDefaultLanguage,
    isLoadingActiveLanguages,
    isLoadingLanguagesWithAISupport,
    isCreatingLanguage: createLanguageMutation.isPending,
    isUpdatingLanguage: updateLanguageMutation.isPending,
    isDeletingLanguage: deleteLanguageMutation.isPending,
    
    // Error states
    languagesError,
    languageSummariesError,
    defaultLanguageError,
    activeLanguagesError,
    languagesWithAISupportError,
    createLanguageError: createLanguageMutation.error,
    updateLanguageError: updateLanguageMutation.error,
    deleteLanguageError: deleteLanguageMutation.error,
    
    // Actions
    createLanguage: createLanguageMutation.mutate,
    updateLanguage: updateLanguageMutation.mutate,
    deleteLanguage: deleteLanguageMutation.mutate,
    refetchLanguages,
    
    // Mutations for direct access
    createLanguageMutation,
    updateLanguageMutation,
    deleteLanguageMutation
  };
}

/**
 * Hook for getting a single language by ID
 */
export function useLanguageById(languageId: string) {
  const { 
    data: language, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['language', languageId],
    queryFn: () => getLanguageById(languageId),
    enabled: !!languageId,
  });

  return {
    language,
    isLoading,
    error,
    refetch
  };
}

/**
 * Hook for getting a single language by code
 */
export function useLanguageByCode(code: string) {
  const { 
    data: language, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['language-by-code', code],
    queryFn: () => getLanguageByCode(code),
    enabled: !!code,
  });

  return {
    language,
    isLoading,
    error,
    refetch
  };
}

/**
 * Hook for getting a single language summary
 */
export function useLanguageSummary(languageId: string) {
  const { 
    data: languageSummary, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['language-summary', languageId],
    queryFn: () => getLanguageSummary(languageId),
    enabled: !!languageId,
  });

  return {
    languageSummary,
    isLoading,
    error,
    refetch
  };
}
