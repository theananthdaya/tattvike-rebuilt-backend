import { ParentStrictModeRepository } from '../interfaces/ParentStrictModeRepository';
import { ParentStrictModeSettings } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of ParentStrictModeRepository
 * Handles all database operations related to strict mode settings
 */
export class ParentStrictModeRepositoryImpl implements ParentStrictModeRepository {
  /**
   * Get strict mode settings by ID
   */
  async getSettingsById(settingsId: string): Promise<ParentStrictModeSettings | null> {
    try {
      const { data, error } = await supabase
        .from('parent_strict_mode_settings')
        .select('*')
        .eq('id', settingsId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        console.error('[ParentStrictModeRepository] Error retrieving settings:', error);
        throw error;
      }

      return data as ParentStrictModeSettings;
    } catch (error) {
      console.error('[ParentStrictModeRepository] Error retrieving settings:', error);
      throw error;
    }
  }

  /**
   * Get strict mode settings for a parent-student pair
   */
  async getSettingsByParentAndStudent(parentId: string, studentId: string): Promise<ParentStrictModeSettings | null> {
    try {
      const { data, error } = await supabase
        .from('parent_strict_mode_settings')
        .select('*')
        .eq('parent_id', parentId)
        .eq('student_id', studentId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        console.error('[ParentStrictModeRepository] Error retrieving settings:', error);
        throw error;
      }

      return data as ParentStrictModeSettings;
    } catch (error) {
      console.error('[ParentStrictModeRepository] Error retrieving settings:', error);
      throw error;
    }
  }

  /**
   * Get all strict mode settings for a parent
   */
  async getSettingsByParentId(parentId: string): Promise<ParentStrictModeSettings[]> {
    try {
      const { data, error } = await supabase
        .from('parent_strict_mode_settings')
        .select('*')
        .eq('parent_id', parentId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[ParentStrictModeRepository] Error retrieving settings:', error);
        throw error;
      }

      return (data || []) as ParentStrictModeSettings[];
    } catch (error) {
      console.error('[ParentStrictModeRepository] Error retrieving settings:', error);
      throw error;
    }
  }

  /**
   * Create or update strict mode settings
   */
  async upsertSettings(settings: Partial<ParentStrictModeSettings>): Promise<ParentStrictModeSettings> {
    try {
      const now = new Date().toISOString();
      const settingsData: Partial<ParentStrictModeSettings> = {
        ...settings,
        created_at: settings.created_at || now,
        updated_at: now,
      };

      // Update enabled_at or disabled_at based on strict_mode_enabled
      if (settings.strict_mode_enabled === true && !settings.enabled_at) {
        settingsData.enabled_at = now;
        settingsData.disabled_at = null;
      } else if (settings.strict_mode_enabled === false && !settings.disabled_at) {
        settingsData.disabled_at = now;
      }

      const { data, error } = await supabase
        .from('parent_strict_mode_settings')
        .upsert(settingsData, {
          onConflict: 'parent_id,student_id',
        })
        .select()
        .single();

      if (error) {
        console.error('[ParentStrictModeRepository] Error upserting settings:', error);
        throw error;
      }

      return data as ParentStrictModeSettings;
    } catch (error) {
      console.error('[ParentStrictModeRepository] Error upserting settings:', error);
      throw error;
    }
  }

  /**
   * Update strict mode settings
   */
  async updateSettings(parentId: string, studentId: string, settings: Partial<ParentStrictModeSettings>): Promise<ParentStrictModeSettings> {
    try {
      const now = new Date().toISOString();
      const updateData: Partial<ParentStrictModeSettings> = {
        ...settings,
        updated_at: now,
      };

      // Update enabled_at or disabled_at based on strict_mode_enabled
      if (settings.strict_mode_enabled === true) {
        updateData.enabled_at = now;
        updateData.disabled_at = null;
      } else if (settings.strict_mode_enabled === false) {
        updateData.disabled_at = now;
      }

      const { data, error } = await supabase
        .from('parent_strict_mode_settings')
        .update(updateData)
        .eq('parent_id', parentId)
        .eq('student_id', studentId)
        .select()
        .single();

      if (error) {
        console.error('[ParentStrictModeRepository] Error updating settings:', error);
        throw error;
      }

      return data as ParentStrictModeSettings;
    } catch (error) {
      console.error('[ParentStrictModeRepository] Error updating settings:', error);
      throw error;
    }
  }

  /**
   * Delete strict mode settings
   */
  async deleteSettings(settingsId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('parent_strict_mode_settings')
        .delete()
        .eq('id', settingsId);

      if (error) {
        console.error('[ParentStrictModeRepository] Error deleting settings:', error);
        throw error;
      }
    } catch (error) {
      console.error('[ParentStrictModeRepository] Error deleting settings:', error);
      throw error;
    }
  }
}

// Create a singleton instance for the application
export const parentStrictModeRepository = new ParentStrictModeRepositoryImpl();


