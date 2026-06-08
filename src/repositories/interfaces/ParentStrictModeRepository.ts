import { ParentStrictModeSettings } from '@/lib/types/dataModels';

/**
 * Repository interface for parent strict mode settings operations
 * Handles all database operations related to strict mode settings
 */
export interface ParentStrictModeRepository {
  /**
   * Get strict mode settings by ID
   * @param settingsId The settings ID
   * @returns The settings or null if not found
   */
  getSettingsById(settingsId: string): Promise<ParentStrictModeSettings | null>;

  /**
   * Get strict mode settings for a parent-student pair
   * @param parentId The parent ID
   * @param studentId The student ID
   * @returns The settings or null if not found
   */
  getSettingsByParentAndStudent(parentId: string, studentId: string): Promise<ParentStrictModeSettings | null>;

  /**
   * Get all strict mode settings for a parent
   * @param parentId The parent ID
   * @returns Array of settings
   */
  getSettingsByParentId(parentId: string): Promise<ParentStrictModeSettings[]>;

  /**
   * Create or update strict mode settings
   * @param settings The settings data
   * @returns The created or updated settings
   */
  upsertSettings(settings: Partial<ParentStrictModeSettings>): Promise<ParentStrictModeSettings>;

  /**
   * Update strict mode settings
   * @param parentId The parent ID
   * @param studentId The student ID
   * @param settings The settings data to update
   * @returns The updated settings
   */
  updateSettings(parentId: string, studentId: string, settings: Partial<ParentStrictModeSettings>): Promise<ParentStrictModeSettings>;

  /**
   * Delete strict mode settings
   * @param settingsId The settings ID
   */
  deleteSettings(settingsId: string): Promise<void>;
}


