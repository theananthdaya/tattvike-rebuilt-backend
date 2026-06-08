import { supabase } from '@/lib/supabase';
import { PracticeConfigurationRepository } from '../interfaces/PracticeConfigurationRepository';
import { PracticeConfiguration, BoardGradeSubjects } from '@/lib/types/dataModels';

export class PracticeConfigurationRepositoryImpl implements PracticeConfigurationRepository {
  /**
   * Get practice configuration by ID
   * Fetches a practice configuration directly by its ID (any type)
   */
  async getPracticeConfigurationById(practiceConfigurationId: string): Promise<PracticeConfiguration | null> {
    try {
      const { data: config, error: configError } = await supabase
        .from('practice_configuration')
        .select('*')
        .eq('id', practiceConfigurationId)
        .single();

      if (configError) {
        if (configError.code === 'PGRST116') {
          return null; // Not found
        }
        console.error('[PracticeConfigurationRepository] Error fetching practice configuration by ID:', configError);
        return null;
      }

      return config as PracticeConfiguration;
    } catch (error) {
      console.error('[PracticeConfigurationRepository] Error getting practice configuration by ID:', error);
      return null;
    }
  }

  /**
   * Get all practice configurations of a specific type
   */
  async getPracticeConfigurationsByType(type: 'Daily' | 'Exam'): Promise<PracticeConfiguration[]> {
    try {
      const { data: configs, error: configError } = await supabase
        .from('practice_configuration')
        .select('*')
        .eq('type', type)
        .order('created_at', { ascending: false });

      if (configError) {
        console.error('[PracticeConfigurationRepository] Error fetching practice configurations by type:', configError);
        return [];
      }

      return configs as PracticeConfiguration[];
    } catch (error) {
      console.error('[PracticeConfigurationRepository] Error getting practice configurations by type:', error);
      return [];
    }
  }

  /**
   * Create a new practice configuration
   */
  async createPracticeConfiguration(data: Partial<PracticeConfiguration>): Promise<PracticeConfiguration> {
    try {
      const { data: config, error: configError } = await supabase
        .from('practice_configuration')
        .insert({
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (configError) {
        console.error('[PracticeConfigurationRepository] Error creating practice configuration:', configError);
        throw configError;
      }

      return config as PracticeConfiguration;
    } catch (error) {
      console.error('[PracticeConfigurationRepository] Error creating practice configuration:', error);
      throw error;
    }
  }

  /**
   * Update an existing practice configuration
   */
  async updatePracticeConfiguration(id: string, data: Partial<PracticeConfiguration>): Promise<PracticeConfiguration> {
    try {
      const { data: config, error: configError } = await supabase
        .from('practice_configuration')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (configError) {
        console.error('[PracticeConfigurationRepository] Error updating practice configuration:', configError);
        throw configError;
      }

      return config as PracticeConfiguration;
    } catch (error) {
      console.error('[PracticeConfigurationRepository] Error updating practice configuration:', error);
      throw error;
    }
  }

  /**
   * Delete a practice configuration
   */
  async deletePracticeConfiguration(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('practice_configuration')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('[PracticeConfigurationRepository] Error deleting practice configuration:', error);
        throw error;
      }
    } catch (error) {
      console.error('[PracticeConfigurationRepository] Error deleting practice configuration:', error);
      throw error;
    }
  }

  /**
   * Get all subjects using a specific practice configuration
   * Returns all board_grade_subjects that have this configuration assigned
   */
  async getSubjectsUsingConfiguration(configId: string): Promise<BoardGradeSubjects[]> {
    try {
      const { data: subjects, error: subjectsError } = await supabase
        .from('board_grade_subjects')
        .select('*')
        .eq('practice_configuration_id', configId)
        .order('title');

      if (subjectsError) {
        console.error('[PracticeConfigurationRepository] Error fetching subjects using configuration:', subjectsError);
        return [];
      }

      return subjects as BoardGradeSubjects[];
    } catch (error) {
      console.error('[PracticeConfigurationRepository] Error getting subjects using configuration:', error);
      return [];
    }
  }
}

// Singleton export
export const practiceConfigurationRepository = new PracticeConfigurationRepositoryImpl();

