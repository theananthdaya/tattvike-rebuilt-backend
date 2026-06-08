import { profileRepository } from '@/repositories/implementations/ProfileRepositoryImpl';
import { boardGradeSubjectTeachersRepository } from '@/repositories/implementations/BoardGradeSubjectTeachersRepositoryImpl';
import { subjectRepository } from '@/repositories/implementations/SubjectRepositoryImpl';
import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { 
  UIPlatformTeacherSummary, 
  UiProfile,
  UiProfileCreateRequest,
  UiProfileUpdateRequest,
  UIPlatformTeacherStats,
  UIAssignedBoardSubject,
  UIBoardSubject,
  UIBoardSubjectSummary
} from '@/lib/types/uiModels';
import { Profiles } from '@/lib/types/dataModels';
import { createUser } from './profileService';
import { 
  mapDbProfileToUiProfile,
  mapDbProfileToUIPlatformTeacherSummary,
  mapUiProfileUpdateRequestToDbProfile,
  mapDbBoardSubjectToUIBoardSubject
} from '@/lib/utils/dataMappers';

/**
 * Service for managing platform teachers and their subject assignments
 * Provides business logic for platform teacher CRUD operations and subject assignment management
 */

/**
 * Get all platform teachers with summary information (view-only UI model)
 */
export async function getAllPlatformTeachers(): Promise<UIPlatformTeacherSummary[]> {
  try {
    // Get all data in parallel for efficiency
    const [platformTeachers, allSubjects] = await Promise.all([
      profileRepository.getAllPlatformTeachers(),
      subjectRepository.getAllSubjects()
    ]);
    
    // Create view-only UI models using data mapper
    const summaries: UIPlatformTeacherSummary[] = [];
    
    for (const teacher of platformTeachers) {
      // Calculate assigned subjects count (business logic)
      const assignments = await boardGradeSubjectTeachersRepository.getActiveAssignmentsByTeacher(teacher.id);
      
      // Use data mapper to convert DB model to UI model
      const summary = mapDbProfileToUIPlatformTeacherSummary(teacher);
      
      // Populate platform teacher-specific fields (business logic)
      summary.assignedSubjects = assignments.length;
      summary.totalSubjects = allSubjects.length;
      
      summaries.push(summary);
    }
    
    return summaries;
  } catch (error) {
    console.error('[platformTeacherManagementService] Error getting all platform teachers:', error);
    throw error;
  }
}

/**
 * Get platform teacher details with assigned subjects (view-only UI model)
 * Returns UIPlatformTeacherSummary with assignedBoardSubjects populated
 */
export async function getPlatformTeacherDetails(teacherId: string): Promise<UIPlatformTeacherSummary | null> {
  try {
    const teacher = await profileRepository.getPlatformTeacherById(teacherId);
    if (!teacher) return null;
    
    // Get assigned subjects with board information (business logic)
    const assignments = await boardGradeSubjectTeachersRepository.getActiveAssignmentsByTeacher(teacherId);
    const assignedSubjects: UIAssignedBoardSubject[] = [];
    
    for (const assignment of assignments) {
      const subject = await subjectRepository.getSubjectById(assignment.board_grade_subject_id);
      if (subject) {
        const boardGrade = await boardRepository.getBoardGradeById(subject.board_grade_id || '');
        const board = boardGrade ? await boardRepository.getBoardById(boardGrade.board_id || '') : null;
        
        assignedSubjects.push({
          id: assignment.id,
          subjectId: assignment.board_grade_subject_id,
          title: subject.title,
          board: board?.title || 'Unknown Board',
          grade: boardGrade?.grade || 0,
          status: assignment.status,
          assigned_date: assignment.start_date,
          end_date: assignment.end_date
        });
      }
    }
    
    // Get total subjects count
    const allSubjects = await subjectRepository.getAllSubjects();
    
    // Use data mapper to convert DB model to UI model
    const details = mapDbProfileToUIPlatformTeacherSummary(teacher);
    
    // Populate platform teacher-specific fields (business logic)
    details.assignedSubjects = assignments.length;
    details.totalSubjects = allSubjects.length;
    details.assignedBoardSubjects = assignedSubjects; // Populated for detail views
    
    return details;
  } catch (error) {
    console.error('[platformTeacherManagementService] Error getting platform teacher details:', error);
    throw error;
  }
}

/**
 * Create a new platform teacher (CRUD operation)
 * Uses unified user management service with secure Edge Function
 * Sends invitation email - user sets their own password via email link
 * @param request - UiProfileCreateRequest (UI model)
 * @returns UiProfile (UI model - invitation email sent)
 */
export async function createPlatformTeacher(request: UiProfileCreateRequest): Promise<UiProfile> {
  try {
    // Validate request
    if (!request.first_name?.trim()) {
      throw new Error('First name is required');
    }
    if (!request.last_name?.trim()) {
      throw new Error('Last name is required');
    }
    if (!request.contact_email?.trim()) {
      throw new Error('Email is required for platform teacher creation');
    }
    
    // Ensure role is platform_teacher
    const createRequest: UiProfileCreateRequest = {
      ...request,
      role: 'platform_teacher',
      school_id: null, // Platform teachers don't have school_id
      grade: null // Platform teachers don't have grade
    };
    
    // Use unified user management service
    // User will receive invitation email and set their own password
    return await createUser(createRequest);
  } catch (error) {
    console.error('[platformTeacherManagementService] Error creating platform teacher:', error);
    throw error;
  }
}

/**
 * Update platform teacher (CRUD operation)
 * @param teacherId - ID of teacher to update
 * @param request - UiProfileUpdateRequest (UI model)
 * @returns UiProfile (UI model)
 */
export async function updatePlatformTeacher(teacherId: string, request: UiProfileUpdateRequest): Promise<UiProfile> {
  try {
    // Verify teacher exists
    const existingTeacher = await profileRepository.getPlatformTeacherById(teacherId);
    if (!existingTeacher) {
      throw new Error('Platform teacher not found');
    }
    
    // Check email/username uniqueness if updating
    if (request.contact_email && request.contact_email !== existingTeacher.username) {
      const emailExists = await profileRepository.getProfileByUsername(request.contact_email);
      if (emailExists) {
        throw new Error('Email already exists');
      }
    }
    
    // Use data mapper to convert UI model to data model
    const profileData = mapUiProfileUpdateRequestToDbProfile(request);
    
    // Update platform teacher
    const teacher = await profileRepository.updatePlatformTeacher(teacherId, profileData);
    
    // Use data mapper to convert data model to UI model
    return mapDbProfileToUiProfile(teacher);
  } catch (error) {
    console.error('[platformTeacherManagementService] Error updating platform teacher:', error);
    throw error;
  }
}

/**
 * Delete platform teacher
 * Deletes both the profile record and the auth user
 */
export async function deletePlatformTeacher(teacherId: string): Promise<void> {
  try {
    // Verify teacher exists
    const existingTeacher = await profileRepository.getPlatformTeacherById(teacherId);
    if (!existingTeacher) {
      throw new Error('Platform teacher not found');
    }
    
    // Check if teacher has active assignments
    const activeAssignments = await boardGradeSubjectTeachersRepository.getActiveAssignmentsByTeacher(teacherId);
    if (activeAssignments.length > 0) {
      throw new Error('Cannot delete platform teacher with active subject assignments. Please remove all assignments first.');
    }
    
    // Delete platform teacher profile
    // Note: Auth user deletion should be handled via Edge Function for security
    // For now, we only delete the profile. Auth user cleanup should be done server-side.
    await profileRepository.deletePlatformTeacher(teacherId);
    
    // TODO: Call Edge Function to delete auth user securely
    // await deleteUserViaEdgeFunction(teacherId);
  } catch (error) {
    console.error('[platformTeacherManagementService] Error deleting platform teacher:', error);
    throw error;
  }
}

/**
 * Assign subject to platform teacher
 */
export async function assignSubjectToTeacher(platformTeacherId: string, boardGradeSubjectId: string, createdBy: string): Promise<void> {
  try {
    // Verify teacher exists
    const teacher = await profileRepository.getPlatformTeacherById(platformTeacherId);
    if (!teacher) {
      throw new Error('Platform teacher not found');
    }
    
    // Verify subject exists
    const subject = await subjectRepository.getSubjectById(boardGradeSubjectId);
    if (!subject) {
      throw new Error('Subject not found');
    }
    
    // Check if already actively assigned (only check active assignments)
    const activeAssignments = await boardGradeSubjectTeachersRepository.getActiveAssignmentsByTeacher(platformTeacherId);
    const alreadyAssigned = activeAssignments.some(a => a.board_grade_subject_id === boardGradeSubjectId);
    
    if (alreadyAssigned) {
      throw new Error('Subject already assigned to this teacher');
    }
    
    // Always create a fresh assignment for complete history
    await boardGradeSubjectTeachersRepository.createAssignment({
      platform_teacher_id: platformTeacherId,
      board_grade_subject_id: boardGradeSubjectId,
      start_date: new Date().toISOString(),
      status: 'active',
      created_by: createdBy,
      updated_by: createdBy
    });
  } catch (error) {
    console.error('[platformTeacherManagementService] Error assigning subject to teacher:', error);
    throw error;
  }
}

/**
 * Unassign subject from platform teacher
 */
export async function unassignSubjectFromTeacher(platformTeacherId: string, boardGradeSubjectId: string, updatedBy: string): Promise<void> {
  try {
    // Verify teacher exists
    const teacher = await profileRepository.getPlatformTeacherById(platformTeacherId);
    if (!teacher) {
      throw new Error('Platform teacher not found');
    }
    
    // Find the active assignment
    const activeAssignments = await boardGradeSubjectTeachersRepository.getActiveAssignmentsByTeacher(platformTeacherId);
    const assignment = activeAssignments.find(a => a.board_grade_subject_id === boardGradeSubjectId);
    
    if (!assignment) {
      throw new Error('Subject assignment not found or already inactive');
    }
    
    // Soft delete: set status to inactive and end_date
    await boardGradeSubjectTeachersRepository.updateAssignment(assignment.id, {
      status: 'inactive',
      end_date: new Date().toISOString(),
      updated_by: updatedBy
    });
  } catch (error) {
    console.error('[platformTeacherManagementService] Error unassigning subject from teacher:', error);
    throw error;
  }
}

/**
 * Get available subjects for assignment (UI model)
 */
export async function getAvailableSubjectsForAssignment(): Promise<UIBoardSubject[]> {
  try {
    const subjects = await boardGradeSubjectTeachersRepository.getUnassignedSubjects();
    // Use data mapper to convert DB models to UI models
    return subjects.map(subject => mapDbBoardSubjectToUIBoardSubject(subject));
  } catch (error) {
    console.error('[platformTeacherManagementService] Error getting available subjects:', error);
    throw error;
  }
}

/**
 * Get subjects available for specific teacher (UI model with board and grade)
 */
export async function getAvailableSubjectsForTeacher(platformTeacherId: string): Promise<UIBoardSubjectSummary[]> {
  try {
    const subjects = await boardGradeSubjectTeachersRepository.getAvailableSubjectsForTeacher(platformTeacherId);
    // Use data mapper to convert DB models to UI models and enrich with board/grade info
    const summaries: UIBoardSubjectSummary[] = [];
    
    for (const subject of subjects) {
      const uiSubject = mapDbBoardSubjectToUIBoardSubject(subject);
      const boardGrade = await boardRepository.getBoardGradeById(subject.board_grade_id || '');
      const board = boardGrade ? await boardRepository.getBoardById(boardGrade.board_id || '') : null;
      
      summaries.push({
        ...uiSubject,
        boardTitle: board?.title || 'Unknown Board',
        grade: boardGrade?.grade || 0,
        totalTopics: 0, // TODO: Calculate from lessons
        totalConcepts: 0, // TODO: Calculate from topics
      });
    }
    
    return summaries;
  } catch (error) {
    console.error('[platformTeacherManagementService] Error getting available subjects for teacher:', error);
    throw error;
  }
}

/**
 * Get platform teacher statistics (view-only UI model)
 */
export async function getPlatformTeacherStats(): Promise<UIPlatformTeacherStats> {
  try {
    const allTeachers = await profileRepository.getAllPlatformTeachers();
    const activeTeachers = allTeachers.filter(t => t.status === 'active');
    const allAssignments = await boardGradeSubjectTeachersRepository.getAllAssignments();
    const unassignedSubjects = await boardGradeSubjectTeachersRepository.getUnassignedSubjects();
    
    // Create view-only UI model directly in service (no data mapper)
    const stats: UIPlatformTeacherStats = {
      totalTeachers: allTeachers.length,
      activeTeachers: activeTeachers.length,
      totalSubjectAssignments: allAssignments.length,
      unassignedSubjects: unassignedSubjects.length,
      averageSubjectsPerTeacher: activeTeachers.length > 0 ? allAssignments.length / activeTeachers.length : 0
    };
    
    return stats;
  } catch (error) {
    console.error('[platformTeacherManagementService] Error getting platform teacher stats:', error);
    throw error;
  }
}

/**
 * Bulk assign subjects to platform teacher
 */
export async function bulkAssignSubjects(platformTeacherId: string, subjectIds: string[], createdBy: string): Promise<void> {
  try {
    // Verify teacher exists
    const teacher = await profileRepository.getPlatformTeacherById(platformTeacherId);
    if (!teacher) {
      throw new Error('Platform teacher not found');
    }
    
    // Verify all subjects exist
    for (const subjectId of subjectIds) {
      const subject = await subjectRepository.getSubjectById(subjectId);
      if (!subject) {
        throw new Error(`Subject with ID ${subjectId} not found`);
      }
    }
    
    // Check for existing active assignments (only check active)
    const activeAssignments = await boardGradeSubjectTeachersRepository.getActiveAssignmentsByTeacher(platformTeacherId);
    const assignedSubjectIds = new Set(activeAssignments.map(a => a.board_grade_subject_id));
    
    const newSubjectIds = subjectIds.filter(id => !assignedSubjectIds.has(id));
    
    if (newSubjectIds.length === 0) {
      throw new Error('All subjects are already assigned to this teacher');
    }
    
    // Create fresh assignments for complete history
    for (const subjectId of newSubjectIds) {
      await boardGradeSubjectTeachersRepository.createAssignment({
        platform_teacher_id: platformTeacherId,
        board_grade_subject_id: subjectId,
        start_date: new Date().toISOString(),
        status: 'active',
        created_by: createdBy,
        updated_by: createdBy
      });
    }
  } catch (error) {
    console.error('[platformTeacherManagementService] Error bulk assigning subjects:', error);
    throw error;
  }
}

/**
 * Bulk unassign subjects from platform teacher
 */
export async function bulkUnassignSubjects(platformTeacherId: string, subjectIds: string[], updatedBy: string): Promise<void> {
  try {
    // Verify teacher exists
    const teacher = await profileRepository.getPlatformTeacherById(platformTeacherId);
    if (!teacher) {
      throw new Error('Platform teacher not found');
    }
    
    // Get active assignments
    const activeAssignments = await boardGradeSubjectTeachersRepository.getActiveAssignmentsByTeacher(platformTeacherId);
    
    // Find active assignments to deactivate
    const assignmentsToDeactivate = activeAssignments.filter(a => subjectIds.includes(a.board_grade_subject_id));
    
    if (assignmentsToDeactivate.length === 0) {
      throw new Error('No matching active assignments found');
    }
    
    // Soft delete: set status to inactive and end_date
    for (const assignment of assignmentsToDeactivate) {
      await boardGradeSubjectTeachersRepository.updateAssignment(assignment.id, {
        status: 'inactive',
        end_date: new Date().toISOString(),
        updated_by: updatedBy
      });
    }
  } catch (error) {
    console.error('[platformTeacherManagementService] Error bulk unassigning subjects:', error);
    throw error;
  }
}
