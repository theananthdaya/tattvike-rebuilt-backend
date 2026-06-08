import { PracticeConfiguration } from '@/lib/types/dataModels';
import { BoardGradeSubjects } from '@/lib/types/dataModels';

/**
 * Practice Configuration Repository
 * 
 * Note: This repository handles both Daily and Exam practice configurations.
 * - Daily: Mapped to board_grade_subjects (topics inherit automatically)
 * - Exam: Mapped to school_grade_exam (handled separately, not in this repository's scope)
 */
export interface PracticeConfigurationRepository {
  /**
   * Get practice configuration by ID
   * Fetches a practice configuration directly by its ID
   * Note: For Daily type, this is typically used to get configs assigned to subjects
   */
  getPracticeConfigurationById(practiceConfigurationId: string): Promise<PracticeConfiguration | null>;
  
  /**
   * Get all practice configurations of a specific type
   * @param type - 'Daily' or 'Exam'
   */
  getPracticeConfigurationsByType(type: 'Daily' | 'Exam'): Promise<PracticeConfiguration[]>;
  
  /**
   * Create a new practice configuration
   */
  createPracticeConfiguration(data: Partial<PracticeConfiguration>): Promise<PracticeConfiguration>;
  
  /**
   * Update an existing practice configuration
   */
  updatePracticeConfiguration(id: string, data: Partial<PracticeConfiguration>): Promise<PracticeConfiguration>;
  
  /**
   * Delete a practice configuration (soft delete or hard delete based on requirements)
   */
  deletePracticeConfiguration(id: string): Promise<void>;
  
  /**
   * Get all subjects using a specific practice configuration
   * Returns all board_grade_subjects that have this configuration assigned
   * Only applicable for Daily type configurations
   * Topics in these subjects automatically inherit the configuration during daily practice
   */
  getSubjectsUsingConfiguration(configId: string): Promise<BoardGradeSubjects[]>;
}

