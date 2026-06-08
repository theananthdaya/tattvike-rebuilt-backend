import { StudentMaturityProfile } from '@/lib/types/dataModels';

/**
 * Repository interface for student maturity profile operations
 * Handles all database operations related to maturity profiles
 */
export interface MaturityProfileRepository {
  /**
   * Get maturity profile for a user
   * @param userId The user ID
   * @returns The maturity profile or null if not found
   */
  getMaturityProfile(userId: string): Promise<StudentMaturityProfile | null>;

  /**
   * Create a new maturity profile
   * @param profile The profile data
   * @returns The created profile
   */
  createMaturityProfile(profile: Partial<StudentMaturityProfile>): Promise<StudentMaturityProfile>;

  /**
   * Update an existing maturity profile
   * @param userId The user ID
   * @param profile The profile data to update
   * @returns The updated profile
   */
  updateMaturityProfile(userId: string, profile: Partial<StudentMaturityProfile>): Promise<StudentMaturityProfile>;

  /**
   * Delete a maturity profile
   * @param userId The user ID
   */
  deleteMaturityProfile(userId: string): Promise<void>;
}


