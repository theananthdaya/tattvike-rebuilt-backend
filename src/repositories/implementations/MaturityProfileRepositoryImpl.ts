import { MaturityProfileRepository } from '../interfaces/MaturityProfileRepository';
import { StudentMaturityProfile } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of MaturityProfileRepository
 * Handles all database operations related to maturity profiles
 */
export class MaturityProfileRepositoryImpl implements MaturityProfileRepository {
  /**
   * Get maturity profile for a user
   */
  async getMaturityProfile(userId: string): Promise<StudentMaturityProfile | null> {
    try {
      const { data, error } = await supabase
        .from('student_maturity_profile')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows returned
          return null;
        }
        console.error('[MaturityProfileRepository] Error retrieving maturity profile:', error);
        throw error;
      }

      return data as StudentMaturityProfile;
    } catch (error) {
      console.error('[MaturityProfileRepository] Error retrieving maturity profile:', error);
      throw error;
    }
  }

  /**
   * Create a new maturity profile
   */
  async createMaturityProfile(profile: Partial<StudentMaturityProfile>): Promise<StudentMaturityProfile> {
    try {
      const now = new Date().toISOString();
      const profileData: Partial<StudentMaturityProfile> = {
        ...profile,
        calibrated_at: profile.calibrated_at || now,
        created_at: now,
        updated_at: now,
      };

      const { data, error } = await supabase
        .from('student_maturity_profile')
        .insert(profileData)
        .select()
        .single();

      if (error) {
        console.error('[MaturityProfileRepository] Error creating maturity profile:', error);
        throw error;
      }

      return data as StudentMaturityProfile;
    } catch (error) {
      console.error('[MaturityProfileRepository] Error creating maturity profile:', error);
      throw error;
    }
  }

  /**
   * Update an existing maturity profile
   */
  async updateMaturityProfile(userId: string, profile: Partial<StudentMaturityProfile>): Promise<StudentMaturityProfile> {
    try {
      const now = new Date().toISOString();
      const updateData: Partial<StudentMaturityProfile> = {
        ...profile,
        updated_at: now,
      };

      const { data, error } = await supabase
        .from('student_maturity_profile')
        .update(updateData)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        console.error('[MaturityProfileRepository] Error updating maturity profile:', error);
        throw error;
      }

      return data as StudentMaturityProfile;
    } catch (error) {
      console.error('[MaturityProfileRepository] Error updating maturity profile:', error);
      throw error;
    }
  }

  /**
   * Delete a maturity profile
   */
  async deleteMaturityProfile(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('student_maturity_profile')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error('[MaturityProfileRepository] Error deleting maturity profile:', error);
        throw error;
      }
    } catch (error) {
      console.error('[MaturityProfileRepository] Error deleting maturity profile:', error);
      throw error;
    }
  }
}

// Create a singleton instance for the application
export const maturityProfileRepository = new MaturityProfileRepositoryImpl();


