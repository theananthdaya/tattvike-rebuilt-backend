import { languageRepository } from '@/repositories/implementations/LanguageRepositoryImpl';
import { Languages } from '@/lib/types/dataModels';
import { UILanguageCreateRequest, UILanguageUpdateRequest, UILanguageSummary } from '@/lib/types/uiModels';
import { mapUiLanguageCreateRequestToDbLanguage, mapUiLanguageUpdateRequestToDbLanguage } from '@/lib/utils/dataMappers';

/**
 * Service for managing platform languages
 * Provides business logic for language CRUD operations and AI support management
 */

/**
 * Get all languages
 */
export async function getAllLanguages(): Promise<Languages[]> {
  try {
    return await languageRepository.getAllLanguages();
  } catch (error) {
    console.error('[languageManagementService] Error getting all languages:', error);
    throw error;
  }
}

/**
 * Get a single language by ID
 */
export async function getLanguageById(languageId: string): Promise<Languages | null> {
  try {
    return await languageRepository.getLanguageById(languageId);
  } catch (error) {
    console.error('[languageManagementService] Error getting language by ID:', error);
    throw error;
  }
}

/**
 * Get a single language by code
 */
export async function getLanguageByCode(code: string): Promise<Languages | null> {
  try {
    return await languageRepository.getLanguageByCode(code);
  } catch (error) {
    console.error('[languageManagementService] Error getting language by code:', error);
    throw error;
  }
}

/**
 * Create a new language
 */
export async function createLanguage(request: UILanguageCreateRequest): Promise<Languages> {
  try {
    // Validate request
    if (!request.code.trim()) {
      throw new Error('Language code is required');
    }
    
    if (!request.name.trim()) {
      throw new Error('Language name is required');
    }
    
    if (!request.nativeName.trim()) {
      throw new Error('Native language name is required');
    }

    // Validate language code format (2-3 characters, lowercase)
    if (!/^[a-z]{2,3}$/.test(request.code.trim())) {
      throw new Error('Language code must be 2-3 lowercase letters (e.g., en, hi, ta)');
    }

    // Check if language code already exists
    const existingLanguage = await languageRepository.getLanguageByCode(request.code.trim());
    if (existingLanguage) {
      throw new Error(`Language with code '${request.code.trim()}' already exists`);
    }

    // If setting as default, unset current default
    if (request.isDefault) {
      const currentDefault = await languageRepository.getDefaultLanguage();
      if (currentDefault) {
        await languageRepository.updateLanguage(currentDefault.id, { is_default: false });
      }
    }

    // Create the language using data mapper
    const languageData = mapUiLanguageCreateRequestToDbLanguage(request);
    const language = await languageRepository.createLanguage(languageData);

    return language;
  } catch (error) {
    console.error('[languageManagementService] Error creating language:', error);
    throw error;
  }
}

/**
 * Update a language
 */
export async function updateLanguage(languageId: string, request: UILanguageUpdateRequest): Promise<Languages> {
  try {
    // Validate request
    if (request.code && !/^[a-z]{2,3}$/.test(request.code.trim())) {
      throw new Error('Language code must be 2-3 lowercase letters (e.g., en, hi, ta)');
    }

    // Check if language code already exists (if updating code)
    if (request.code) {
      const existingLanguage = await languageRepository.getLanguageByCode(request.code.trim());
      if (existingLanguage && existingLanguage.id !== languageId) {
        throw new Error(`Language with code '${request.code.trim()}' already exists`);
      }
    }

    // If setting as default, unset current default
    if (request.isDefault) {
      const currentDefault = await languageRepository.getDefaultLanguage();
      if (currentDefault && currentDefault.id !== languageId) {
        await languageRepository.updateLanguage(currentDefault.id, { is_default: false });
      }
    }

    // Update the language using data mapper
    const languageData = mapUiLanguageUpdateRequestToDbLanguage(request);
    const language = await languageRepository.updateLanguage(languageId, languageData);

    return language;
  } catch (error) {
    console.error('[languageManagementService] Error updating language:', error);
    throw error;
  }
}

/**
 * Delete a language
 */
export async function deleteLanguage(languageId: string): Promise<void> {
  try {
    // Check if this is the default language
    const language = await languageRepository.getLanguageById(languageId);
    if (language?.is_default) {
      throw new Error('Cannot delete the default language. Please set another language as default first.');
    }

    // Delete the language
    await languageRepository.deleteLanguage(languageId);
  } catch (error) {
    console.error('[languageManagementService] Error deleting language:', error);
    throw error;
  }
}

/**
 * Get default language
 */
export async function getDefaultLanguage(): Promise<Languages | null> {
  try {
    return await languageRepository.getDefaultLanguage();
  } catch (error) {
    console.error('[languageManagementService] Error getting default language:', error);
    throw error;
  }
}

/**
 * Get active languages
 */
export async function getActiveLanguages(): Promise<Languages[]> {
  try {
    return await languageRepository.getActiveLanguages();
  } catch (error) {
    console.error('[languageManagementService] Error getting active languages:', error);
    throw error;
  }
}

/**
 * Get languages with AI support
 */
export async function getLanguagesWithAISupport(): Promise<Languages[]> {
  try {
    return await languageRepository.getLanguagesWithAISupport();
  } catch (error) {
    console.error('[languageManagementService] Error getting languages with AI support:', error);
    throw error;
  }
}

/**
 * Get language summary for UI display
 */
export async function getLanguageSummary(languageId: string): Promise<UILanguageSummary | null> {
  try {
    const language = await languageRepository.getLanguageById(languageId);
    if (!language) return null;

    return {
      id: language.id,
      code: language.code,
      name: language.name,
      nativeName: language.native_name,
      status: language.status,
      isDefault: language.is_default,
      aiSupport: language.ai_support,
      lastUpdated: language.last_updated
    };
  } catch (error) {
    console.error('[languageManagementService] Error getting language summary:', error);
    throw error;
  }
}

/**
 * Get all language summaries for UI display
 */
export async function getAllLanguageSummaries(): Promise<UILanguageSummary[]> {
  try {
    const languages = await languageRepository.getAllLanguages();
    const summaries: UILanguageSummary[] = [];

    for (const language of languages) {
      summaries.push({
        id: language.id,
        code: language.code,
        name: language.name,
        nativeName: language.native_name,
        status: language.status,
        isDefault: language.is_default,
        aiSupport: language.ai_support,
        lastUpdated: language.last_updated
      });
    }

    return summaries;
  } catch (error) {
    console.error('[languageManagementService] Error getting all language summaries:', error);
    throw error;
  }
}
