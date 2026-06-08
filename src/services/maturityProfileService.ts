import { maturityProfileRepository } from '@/repositories/implementations/MaturityProfileRepositoryImpl';
import { profileRepository } from '@/repositories/implementations/ProfileRepositoryImpl';
import { 
  UIStudentMaturityProfile, 
  UIStudentMaturityProfileCreateRequest,
  UIStudentMaturityProfileUpdateRequest 
} from '@/lib/types/uiModels';
import { 
  mapDbMaturityProfileToUi, 
  mapUiMaturityProfileToDb 
} from '@/lib/utils/dataMappers';

/**
 * Service for managing student maturity profiles
 * Handles calibration from grade level, diagnostic chat, or writing samples
 */

/**
 * Get maturity profile for a user
 * @param userId The user ID
 * @returns The maturity profile or null if not found
 */
export async function getMaturityProfile(userId: string): Promise<UIStudentMaturityProfile | null> {
  try {
    const profile = await maturityProfileRepository.getMaturityProfile(userId);
    if (!profile) {
      return null;
    }
    return mapDbMaturityProfileToUi(profile);
  } catch (error) {
    console.error('[maturityProfileService] Error getting maturity profile:', error);
    throw error;
  }
}

/**
 * Create or update maturity profile
 * If profile exists, updates it; otherwise creates new one
 * @param userId The user ID
 * @param request The profile data
 * @returns The created or updated profile
 */
export async function createOrUpdateMaturityProfile(
  userId: string,
  request: UIStudentMaturityProfileCreateRequest | UIStudentMaturityProfileUpdateRequest
): Promise<UIStudentMaturityProfile> {
  try {
    const existingProfile = await maturityProfileRepository.getMaturityProfile(userId);
    
    if (existingProfile) {
      // Update existing profile
      const updateData = mapUiMaturityProfileToDb({
        ...request,
        id: existingProfile.id,
        userId: existingProfile.user_id,
        createdAt: existingProfile.created_at,
        updatedAt: existingProfile.updated_at,
      });
      const updated = await maturityProfileRepository.updateMaturityProfile(userId, updateData);
      return mapDbMaturityProfileToUi(updated);
    } else {
      // Create new profile
      const createData = mapUiMaturityProfileToDb({
        ...request,
        userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      const created = await maturityProfileRepository.createMaturityProfile(createData);
      return mapDbMaturityProfileToUi(created);
    }
  } catch (error) {
    console.error('[maturityProfileService] Error creating/updating maturity profile:', error);
    throw error;
  }
}

/**
 * Initialize maturity profile from grade level
 * Called when student first uses chat mode
 * @param userId The user ID
 * @returns The created profile
 */
export async function initializeMaturityProfileFromGrade(userId: string): Promise<UIStudentMaturityProfile> {
  try {
    // Get student profile to get grade
    const profile = await profileRepository.getProfile(userId);
    if (!profile) {
      throw new Error('Student profile not found');
    }

    // Determine vocab band based on grade (business logic)
    let vocabBand: 'basic' | 'intermediate' | 'advanced' | null = null;
    if (profile.grade) {
      if (profile.grade <= 7) {
        vocabBand = 'basic';
      } else if (profile.grade <= 9) {
        vocabBand = 'intermediate';
      } else {
        vocabBand = 'advanced';
      }
    }

    const request: UIStudentMaturityProfileCreateRequest = {
      userId,
      gradeLevel: profile.grade?.toString() || null,
      vocabBand,
    };

    return await createOrUpdateMaturityProfile(userId, request);
  } catch (error) {
    console.error('[maturityProfileService] Error initializing maturity profile:', error);
    throw error;
  }
}

/**
 * Calibrate maturity profile from diagnostic chat
 * Analyzes student responses to determine vocab band
 * @param userId The user ID
 * @param diagnosticData The diagnostic conversation data
 * @returns The updated profile
 */
export async function calibrateFromDiagnostic(
  userId: string,
  diagnosticData: {
    responses: string[];
    avgResponseLength: number;
    vocabularyComplexity: 'basic' | 'intermediate' | 'advanced';
  }
): Promise<UIStudentMaturityProfile> {
  try {
    const existingProfile = await getMaturityProfile(userId);
    const profile = await profileRepository.getProfile(userId);
    
    const request: UIStudentMaturityProfileUpdateRequest = {
      id: existingProfile?.id || '',
      userId,
      gradeLevel: profile?.grade?.toString() || existingProfile?.gradeLevel || null,
      vocabBand: diagnosticData.vocabularyComplexity,
    };

    return await createOrUpdateMaturityProfile(userId, request);
  } catch (error) {
    console.error('[maturityProfileService] Error calibrating from diagnostic:', error);
    throw error;
  }
}

/**
 * Calibrate maturity profile from writing sample
 * Analyzes uploaded writing sample to determine vocab band
 * @param userId The user ID
 * @param sampleText The writing sample text
 * @returns The updated profile
 */
export async function calibrateFromWritingSample(
  userId: string,
  sampleText: string
): Promise<UIStudentMaturityProfile> {
  try {
    // Simple analysis (can be enhanced with AI analysis)
    const wordCount = sampleText.split(/\s+/).length;
    const avgWordLength = sampleText.split(/\s+/).reduce((sum, word) => sum + word.length, 0) / wordCount;
    const hasComplexWords = /(therefore|however|consequently|furthermore|nevertheless)/i.test(sampleText);
    
    let vocabBand: 'basic' | 'intermediate' | 'advanced' | null = null;
    if (avgWordLength < 4 || wordCount < 50) {
      vocabBand = 'basic';
    } else if (avgWordLength < 5.5 || !hasComplexWords) {
      vocabBand = 'intermediate';
    } else {
      vocabBand = 'advanced';
    }

    const existingProfile = await getMaturityProfile(userId);
    const profile = await profileRepository.getProfile(userId);
    
    const request: UIStudentMaturityProfileUpdateRequest = {
      id: existingProfile?.id || '',
      userId,
      gradeLevel: profile?.grade?.toString() || existingProfile?.gradeLevel || null,
      vocabBand,
    };

    return await createOrUpdateMaturityProfile(userId, request);
  } catch (error) {
    console.error('[maturityProfileService] Error calibrating from writing sample:', error);
    throw error;
  }
}


