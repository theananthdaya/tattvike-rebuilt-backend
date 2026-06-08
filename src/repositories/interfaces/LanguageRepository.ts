import { Languages } from '@/lib/types/dataModels';

export interface LanguageRepository {
  getAllLanguages(): Promise<Languages[]>;
  getLanguageById(id: string): Promise<Languages | null>;
  getLanguageByCode(code: string): Promise<Languages | null>;
  createLanguage(languageData: Partial<Languages>): Promise<Languages>;
  updateLanguage(id: string, languageData: Partial<Languages>): Promise<Languages>;
  deleteLanguage(id: string): Promise<void>;
  
  // Special methods
  getDefaultLanguage(): Promise<Languages | null>;
  getActiveLanguages(): Promise<Languages[]>;
  getLanguagesWithAISupport(): Promise<Languages[]>;
}
