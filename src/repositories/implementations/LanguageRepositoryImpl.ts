import { supabase } from '@/lib/supabase';
import { LanguageRepository } from '../interfaces/LanguageRepository';
import { Languages } from '@/lib/types/dataModels';

export class LanguageRepositoryImpl implements LanguageRepository {
  async getAllLanguages(): Promise<Languages[]> {
    try {
      const { data, error } = await supabase
        .from('languages')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.error('[LanguageRepository] Error retrieving languages:', error);
        return [];
      }

      return data as Languages[];
    } catch (error) {
      console.error('[LanguageRepository] Error retrieving languages:', error);
      return [];
    }
  }

  async getLanguageById(id: string): Promise<Languages | null> {
    try {
      const { data, error } = await supabase
        .from('languages')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[LanguageRepository] Error retrieving language:', error);
        return null;
      }

      return data as Languages;
    } catch (error) {
      console.error('[LanguageRepository] Error retrieving language:', error);
      return null;
    }
  }

  async getLanguageByCode(code: string): Promise<Languages | null> {
    try {
      const { data, error } = await supabase
        .from('languages')
        .select('*')
        .eq('code', code.toLowerCase())
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[LanguageRepository] Error retrieving language by code:', error);
        return null;
      }

      return data as Languages;
    } catch (error) {
      console.error('[LanguageRepository] Error retrieving language by code:', error);
      return null;
    }
  }

  async createLanguage(languageData: Partial<Languages>): Promise<Languages> {
    try {
      const { data, error } = await supabase
        .from('languages')
        .insert([{
          ...languageData,
          code: languageData.code?.toLowerCase(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          last_updated: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('[LanguageRepository] Error creating language:', error);
        throw error;
      }

      return data as Languages;
    } catch (error) {
      console.error('[LanguageRepository] Error creating language:', error);
      throw error;
    }
  }

  async updateLanguage(id: string, languageData: Partial<Languages>): Promise<Languages> {
    try {
      const { data, error } = await supabase
        .from('languages')
        .update({
          ...languageData,
          code: languageData.code?.toLowerCase(),
          updated_at: new Date().toISOString(),
          last_updated: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[LanguageRepository] Error updating language:', error);
        throw error;
      }

      return data as Languages;
    } catch (error) {
      console.error('[LanguageRepository] Error updating language:', error);
      throw error;
    }
  }

  async deleteLanguage(id: string): Promise<void> {
    try {
      // Check if this is the default language
      const language = await this.getLanguageById(id);
      if (language?.is_default) {
        throw new Error('Cannot delete the default language');
      }

      const { error } = await supabase
        .from('languages')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('[LanguageRepository] Error deleting language:', error);
        throw error;
      }
    } catch (error) {
      console.error('[LanguageRepository] Error deleting language:', error);
      throw error;
    }
  }

  async getDefaultLanguage(): Promise<Languages | null> {
    try {
      const { data, error } = await supabase
        .from('languages')
        .select('*')
        .eq('is_default', true)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[LanguageRepository] Error retrieving default language:', error);
        return null;
      }

      return data as Languages;
    } catch (error) {
      console.error('[LanguageRepository] Error retrieving default language:', error);
      return null;
    }
  }

  async getActiveLanguages(): Promise<Languages[]> {
    try {
      const { data, error } = await supabase
        .from('languages')
        .select('*')
        .eq('status', 'active')
        .order('name', { ascending: true });

      if (error) {
        console.error('[LanguageRepository] Error retrieving active languages:', error);
        return [];
      }

      return data as Languages[];
    } catch (error) {
      console.error('[LanguageRepository] Error retrieving active languages:', error);
      return [];
    }
  }

  async getLanguagesWithAISupport(): Promise<Languages[]> {
    try {
      const { data, error } = await supabase
        .from('languages')
        .select('*')
        .eq('ai_support', true)
        .eq('status', 'active')
        .order('name', { ascending: true });

      if (error) {
        console.error('[LanguageRepository] Error retrieving languages with AI support:', error);
        return [];
      }

      return data as Languages[];
    } catch (error) {
      console.error('[LanguageRepository] Error retrieving languages with AI support:', error);
      return [];
    }
  }
}

export const languageRepository = new LanguageRepositoryImpl();
