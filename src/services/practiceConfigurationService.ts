import { practiceConfigurationRepository } from '@/repositories/implementations/PracticeConfigurationRepositoryImpl';
import { subjectRepository } from '@/repositories/implementations/SubjectRepositoryImpl';
import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { getTopics } from './topicService';
import {
  UIPracticeConfiguration,
  UIPracticeConfigurationCreateRequest,
  UIPracticeConfigurationUpdateRequest,
  UIPracticeConfigurationOverview,
  UIPracticeConfigurationMapping,
  UILessonTopicMapping,
  UIBoardSubjectSummary
} from '@/lib/types/uiModels';
import {
  mapDbPracticeConfigurationToUIPracticeConfiguration
} from '@/lib/utils/dataMappers';
import { mapDbBoardSubjectToUIBoardSubject } from '@/lib/utils/dataMappers';

/**
 * Practice Configuration Service
 * Handles business logic for practice configuration management
 * 
 * Important Notes:
 * - Daily Practice Configuration: Only mapped to subjects (board_grade_subjects.practice_configuration_id)
 *   Topics automatically inherit the configuration from their subject during daily practice.
 *   No explicit mapping to lessons or topics is needed or supported.
 * 
 * - Exam Practice Configuration: Mapped to school_grade_exam (not handled in this service)
 *   This service only handles Daily type configurations for subject-level assignments.
 */

/**
 * Get all Exam-type practice configurations (for assignment to subject exams by school teacher).
 * Does not require platform teacher context; returns configs created by platform teachers.
 */
export async function getExamPracticeConfigurations(): Promise<UIPracticeConfiguration[]> {
  try {
    const configs = await practiceConfigurationRepository.getPracticeConfigurationsByType('Exam');
    return configs.map(mapDbPracticeConfigurationToUIPracticeConfiguration);
  } catch (error) {
    console.error('[PracticeConfigurationService] Error getting exam practice configurations:', error);
    throw error;
  }
}

/**
 * Get all practice configurations (optionally filtered by type)
 */
export async function getAllPracticeConfigurations(
  platformTeacherId: string,
  type?: 'Daily' | 'Exam'
): Promise<UIPracticeConfiguration[]> {
  try {
    // Get configurations by type (or all if type not specified)
    const configs = type
      ? await practiceConfigurationRepository.getPracticeConfigurationsByType(type)
      : [
          ...(await practiceConfigurationRepository.getPracticeConfigurationsByType('Daily')),
          ...(await practiceConfigurationRepository.getPracticeConfigurationsByType('Exam'))
        ];

    // Map to UI models
    return configs.map(mapDbPracticeConfigurationToUIPracticeConfiguration);
  } catch (error) {
    console.error('[PracticeConfigurationService] Error getting all practice configurations:', error);
    throw error;
  }
}

/**
 * Get practice configuration overview with usage statistics
 * Shows subjects using the configuration
 * For Daily type: Topics in these subjects automatically inherit the configuration
 */
export async function getPracticeConfigurationOverview(
  platformTeacherId: string,
  configId: string
): Promise<UIPracticeConfigurationOverview> {
  try {
    // Get configuration
    const config = await practiceConfigurationRepository.getPracticeConfigurationById(configId);
    if (!config) {
      throw new Error('Practice configuration not found');
    }

    // Get subjects using this configuration (only applicable for Daily type, but no validation needed on fetch)
    const subjects = await practiceConfigurationRepository.getSubjectsUsingConfiguration(configId);

    // Get board grade names for subjects (simplified - would need board repository)
    const subjectsWithDetails = subjects.map(subject => ({
      id: subject.id,
      title: subject.title,
      boardGrade: '' // TODO: Get board grade name from board repository
    }));

    return {
      configuration: mapDbPracticeConfigurationToUIPracticeConfiguration(config),
      usage: {
        totalSubjects: subjects.length,
        subjects: subjectsWithDetails
      },
      createdAt: config.created_at,
      updatedAt: config.updated_at
    };
  } catch (error) {
    console.error('[PracticeConfigurationService] Error getting practice configuration overview:', error);
    throw error;
  }
}

/**
 * Create a new practice configuration
 */
export async function createPracticeConfiguration(
  platformTeacherId: string,
  data: UIPracticeConfigurationCreateRequest
): Promise<UIPracticeConfiguration> {
  try {
    // Validate: For Daily type, totalTime should be null
    if (data.type === 'Daily' && data.totalTime !== null && data.totalTime !== undefined) {
      throw new Error('Daily practice configurations must have totalTime set to null');
    }

    // Validate: For Exam type, totalTime is required
    if (data.type === 'Exam' && (!data.totalTime || data.totalTime <= 0)) {
      throw new Error('Exam practice configurations must have a valid totalTime');
    }

    // Map UI model to data model
    const configData = {
      type: data.type,
      no_of_1mark_questions: data.noOf1MarkQuestions,
      no_of_2mark_questions: data.noOf2MarkQuestions,
      no_of_5mark_questions: data.noOf5MarkQuestions,
      no_of_10mark_questions: data.noOf10MarkQuestions,
      no_of_15mark_questions: data.noOf15MarkQuestions,
      total_marks: data.totalMarks,
      total_time: data.totalTime ?? null,
      created_by: platformTeacherId,
      updated_by: platformTeacherId
    };

    // Create configuration
    const config = await practiceConfigurationRepository.createPracticeConfiguration(configData);

    // Map to UI model
    return mapDbPracticeConfigurationToUIPracticeConfiguration(config);
  } catch (error) {
    console.error('[PracticeConfigurationService] Error creating practice configuration:', error);
    throw error;
  }
}

/**
 * Update an existing practice configuration
 */
export async function updatePracticeConfiguration(
  platformTeacherId: string,
  configId: string,
  updates: UIPracticeConfigurationUpdateRequest
): Promise<UIPracticeConfiguration> {
  try {
    // Get existing configuration to check type
    const existingConfig = await practiceConfigurationRepository.getPracticeConfigurationById(configId);
    if (!existingConfig) {
      throw new Error('Practice configuration not found');
    }

    // Validate: For Daily type, totalTime should be null
    if (existingConfig.type === 'Daily' && updates.totalTime !== null && updates.totalTime !== undefined) {
      throw new Error('Daily practice configurations must have totalTime set to null');
    }

    // Validate: For Exam type, totalTime is required if being updated
    if (existingConfig.type === 'Exam' && updates.totalTime !== undefined && (!updates.totalTime || updates.totalTime <= 0)) {
      throw new Error('Exam practice configurations must have a valid totalTime');
    }

    // Map UI model to data model
    const updateData: Partial<typeof existingConfig> = {};
    if (updates.noOf1MarkQuestions !== undefined) updateData.no_of_1mark_questions = updates.noOf1MarkQuestions;
    if (updates.noOf2MarkQuestions !== undefined) updateData.no_of_2mark_questions = updates.noOf2MarkQuestions;
    if (updates.noOf5MarkQuestions !== undefined) updateData.no_of_5mark_questions = updates.noOf5MarkQuestions;
    if (updates.noOf10MarkQuestions !== undefined) updateData.no_of_10mark_questions = updates.noOf10MarkQuestions;
    if (updates.noOf15MarkQuestions !== undefined) updateData.no_of_15mark_questions = updates.noOf15MarkQuestions;
    if (updates.totalMarks !== undefined) updateData.total_marks = updates.totalMarks;
    if (updates.totalTime !== undefined) updateData.total_time = updates.totalTime;
    updateData.updated_by = platformTeacherId;

    // Update configuration
    const config = await practiceConfigurationRepository.updatePracticeConfiguration(configId, updateData);

    // Map to UI model
    return mapDbPracticeConfigurationToUIPracticeConfiguration(config);
  } catch (error) {
    console.error('[PracticeConfigurationService] Error updating practice configuration:', error);
    throw error;
  }
}

/**
 * Delete a practice configuration
 */
export async function deletePracticeConfiguration(
  platformTeacherId: string,
  configId: string
): Promise<void> {
  try {
    // Check if configuration is being used
    const subjectsUsing = await practiceConfigurationRepository.getSubjectsUsingConfiguration(configId);
    if (subjectsUsing.length > 0) {
      throw new Error(`Cannot delete practice configuration: It is being used by ${subjectsUsing.length} subject(s)`);
    }

    // Delete configuration
    await practiceConfigurationRepository.deletePracticeConfiguration(configId);
  } catch (error) {
    console.error('[PracticeConfigurationService] Error deleting practice configuration:', error);
    throw error;
  }
}

/**
 * Bulk map practice configuration to multiple subjects
 * Only for Daily type configurations.
 * Topics in these subjects will automatically inherit the configuration during daily practice.
 * No explicit mapping to lessons or topics is needed.
 * Type validation: Only Daily type can be assigned to subjects (validated at insert/update time)
 */
export async function bulkMapConfigurationToSubjects(
  platformTeacherId: string,
  configId: string,
  subjectIds: string[]
): Promise<void> {
  try {
    // Verify configuration exists
    const config = await practiceConfigurationRepository.getPracticeConfigurationById(configId);
    if (!config) {
      throw new Error('Practice configuration not found');
    }
    // Type validation: Only Daily type can be assigned to subjects
    // This is a business rule validation, not a fetch validation
    if (config.type !== 'Daily') {
      throw new Error('Only Daily practice configurations can be assigned to subjects. Exam configurations are assigned to school_grade_exam separately.');
    }

    // Verify all subjects are assigned to this platform teacher
    const assignedSubjects = await subjectRepository.getSubjectsByPlatformTeacher(platformTeacherId);
    const assignedSubjectIds = assignedSubjects.map(s => s.id);
    
    for (const subjectId of subjectIds) {
      if (!assignedSubjectIds.includes(subjectId)) {
        throw new Error(`Subject ${subjectId} is not assigned to this platform teacher`);
      }
    }

    // Update each subject with the practice configuration
    // Topics will automatically inherit this configuration during daily practice
    for (const subjectId of subjectIds) {
      await subjectRepository.updateBoardSubject(subjectId, {
        practice_configuration_id: configId
      });
    }
  } catch (error) {
    console.error('[PracticeConfigurationService] Error bulk mapping configuration to subjects:', error);
    throw error;
  }
}

/**
 * Get configuration usage mapping (read-only display)
 * Shows which subjects use this configuration and their lessons/topics
 * For Daily type: Topics inherit from subject automatically - this is for display only
 * For Exam type: Not used (handled separately for school_grade_exam)
 */
export async function getConfigurationUsage(
  platformTeacherId: string,
  configId: string
): Promise<UILessonTopicMapping> {
  try {
    // Get configuration
    const config = await practiceConfigurationRepository.getPracticeConfigurationById(configId);
    if (!config) {
      throw new Error('Practice configuration not found');
    }

    // Get subjects using this configuration
    const subjects = await practiceConfigurationRepository.getSubjectsUsingConfiguration(configId);

    // Build detailed mapping with lessons and topics (for display purposes)
    // Note: Topics inherit the configuration from their subject - no explicit mapping exists
    const subjectsWithDetails = await Promise.all(
      subjects.map(async (subject) => {
        // Get board and grade information
        let boardTitle = undefined;
        let grade = undefined;
        if (subject.board_grade_id) {
          const boardGrade = await boardRepository.getBoardGradeById(subject.board_grade_id);
          if (boardGrade) {
            grade = boardGrade.grade;
            if (boardGrade.board_id) {
              const boardData = await boardRepository.getBoardById(boardGrade.board_id);
              if (boardData) {
                boardTitle = boardData.title;
              }
            }
          }
        }

        const lessons = await subjectRepository.getLessons(subject.id);
        const lessonsWithTopics = await Promise.all(
          lessons.map(async (lesson) => {
            const topics = await getTopics(lesson.id);
            return {
              id: lesson.id,
              title: lesson.title,
              topics: topics.map(topic => ({
                id: topic.id,
                title: topic.title
              }))
            };
          })
        );

        return {
          id: subject.id,
          title: subject.title,
          boardTitle,
          grade,
          lessons: lessonsWithTopics
        };
      })
    );

    return {
      configurationId: configId,
      configurationName: `${config.type} - ${config.total_marks} marks`,
      subjects: subjectsWithDetails
    };
  } catch (error) {
    console.error('[PracticeConfigurationService] Error getting configuration usage:', error);
    throw error;
  }
}

/**
 * Get subjects using a configuration as UI summaries with board and grade information
 * @param configId The practice configuration ID
 * @returns Array of UIBoardSubjectSummary with board and grade information
 */
export async function getSubjectsUsingConfigurationAsSummaries(configId: string): Promise<UIBoardSubjectSummary[]> {
  try {
    const subjects = await practiceConfigurationRepository.getSubjectsUsingConfiguration(configId);
    
    // Transform to UI models with board and grade information
    const summaries: UIBoardSubjectSummary[] = await Promise.all(
      subjects.map(async (subject) => {
        const uiSubject = mapDbBoardSubjectToUIBoardSubject(subject);
        
        // Populate board and grade display values
        let boardTitle = undefined;
        let grade = undefined;
        
        if (subject.board_grade_id) {
          const boardGrade = await boardRepository.getBoardGradeById(subject.board_grade_id);
          if (boardGrade) {
            grade = boardGrade.grade;
            if (boardGrade.board_id) {
              const boardData = await boardRepository.getBoardById(boardGrade.board_id);
              if (boardData) {
                boardTitle = boardData.title;
              }
            }
          }
        }
        
        return {
          ...uiSubject,
          boardTitle,
          grade,
          totalTopics: 0, // TODO: Calculate from lessons
          totalConcepts: 0, // TODO: Calculate from topics
        };
      })
    );
    
    return summaries;
  } catch (error) {
    console.error('[PracticeConfigurationService] Error getting subjects using configuration as summaries:', error);
    throw error;
  }
}

