import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import { groupRepository } from '@/repositories/implementations/GroupRepositoryImpl';
import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { profileRepository } from '@/repositories/implementations/ProfileRepositoryImpl';
import { Schools, Groups, Boards, SchoolsWithRelations, GroupsWithRelations } from '@/lib/types/dataModels';
import { UISchoolSummary, UISchoolCreateRequest, UISchoolUpdateRequest, UiProfile, UiProfileUpdateRequest } from '@/lib/types/uiModels';
import { mapUiSchoolCreateRequestToDbSchool, mapUiSchoolUpdateRequestToDbSchool, mapDbProfileToUiProfile, mapUiProfileUpdateRequestToDbProfile } from '@/lib/utils/dataMappers';

/**
 * Service for managing schools and their configurations
 * Provides business logic for school CRUD operations and relationship management
 */

/**
 * Get all schools with their relationships
 */
export async function getAllSchoolsWithRelations(): Promise<SchoolsWithRelations[]> {
  try {
    return await schoolRepository.getAllSchoolsWithRelations();
  } catch (error) {
    console.error('[schoolManagementService] Error getting schools with relations:', error);
    throw error;
  }
}

/**
 * Get a single school with its relationships
 */
export async function getSchoolWithRelations(schoolId: string): Promise<SchoolsWithRelations | null> {
  try {
    return await schoolRepository.getSchoolWithRelations(schoolId);
  } catch (error) {
    console.error('[schoolManagementService] Error getting school with relations:', error);
    throw error;
  }
}

/**
 * Create a new school with specified grades
 */
export async function createSchoolWithGrades(request: UISchoolCreateRequest): Promise<Schools> {
  try {
    // Validate request
    if (!request.groupId.trim()) {
      throw new Error('Group ID is required');
    }
    
    if (!request.boardId.trim()) {
      throw new Error('Board ID is required');
    }
    
    if (!request.title.trim()) {
      throw new Error('School title is required');
    }
    
    if (!request.grades || request.grades.length === 0) {
      throw new Error('At least one grade must be specified');
    }

    // Validate grades (should be 1-12)
    const invalidGrades = request.grades.filter(grade => grade < 1 || grade > 12);
    if (invalidGrades.length > 0) {
      throw new Error(`Invalid grades: ${invalidGrades.join(', ')}. Grades must be between 1 and 12.`);
    }

    // Create the school using data mapper
    const schoolData = mapUiSchoolCreateRequestToDbSchool(request);
    const school = await schoolRepository.createSchool(schoolData);

    // Create school grades with board_grade_id from the request
    for (const grade of request.grades) {
      const boardGradeId = request.gradeBoardGradeMap[grade];
      if (!boardGradeId) {
        throw new Error(`Board grade ID not provided for grade ${grade}. Please ensure the board has this grade configured.`);
      }

      await schoolRepository.createSchoolGrade({
        school_id: school.id,
        board_grade_id: boardGradeId,
        grade
      });
    }

    return school;
  } catch (error) {
    console.error('[schoolManagementService] Error creating school with grades:', error);
    throw error;
  }
}

/**
 * Update a school and its grades
 */
export async function updateSchoolWithGrades(schoolId: string, request: UISchoolUpdateRequest): Promise<Schools> {
  try {
    // Validate request
    if (request.grades && request.grades.length === 0) {
      throw new Error('At least one grade must be specified');
    }

    if (request.grades) {
      // Validate grades (should be 1-12)
      const invalidGrades = request.grades.filter(grade => grade < 1 || grade > 12);
      if (invalidGrades.length > 0) {
        throw new Error(`Invalid grades: ${invalidGrades.join(', ')}. Grades must be between 1 and 12.`);
      }
    }

    // Update the school using data mapper
    const schoolData = mapUiSchoolUpdateRequestToDbSchool(request);
    const updatedSchool = await schoolRepository.updateSchool(schoolId, schoolData);

    // Update grades if specified
    if (request.grades) {
      // Validate grades (should be 1-12)
      const invalidGrades = request.grades.filter(grade => grade < 1 || grade > 12);
      if (invalidGrades.length > 0) {
        throw new Error(`Invalid grades: ${invalidGrades.join(', ')}. Grades must be between 1 and 12.`);
      }

      // Get existing grades
      const existingGrades = await schoolRepository.getSchoolGrades(schoolId);
      const existingGradeNumbers = new Set(existingGrades.map(g => g.grade));
      const requestedGradeNumbers = new Set(request.grades);
      
      // Find grades to delete (exist in DB but not in request)
      const gradesToDelete = existingGrades.filter(grade => !requestedGradeNumbers.has(grade.grade));
      
      // Find grades to create (exist in request but not in DB)
      const gradesToCreate = request.grades.filter(grade => !existingGradeNumbers.has(grade));

      // Delete only removed grades
      for (const grade of gradesToDelete) {
        await schoolRepository.deleteSchoolGrade(grade.id);
      }

      // Create only new grades with board_grade_id from the request
      for (const grade of gradesToCreate) {
        const boardGradeId = request.gradeBoardGradeMap?.[grade];
        if (!boardGradeId) {
          throw new Error(`Board grade ID not provided for grade ${grade}. Please ensure the board has this grade configured.`);
        }

        await schoolRepository.createSchoolGrade({
          school_id: schoolId,
          board_grade_id: boardGradeId,
          grade
        });
      }
    }

    return updatedSchool;
  } catch (error) {
    console.error('[schoolManagementService] Error updating school with grades:', error);
    throw error;
  }
}

/**
 * Delete a school and all its associated data
 */
export async function deleteSchoolWithGrades(schoolId: string): Promise<void> {
  try {
    // Delete school grades first
    const existingGrades = await schoolRepository.getSchoolGrades(schoolId);
    for (const grade of existingGrades) {
      await schoolRepository.deleteSchoolGrade(grade.id);
    }

    // Delete the school
    await schoolRepository.deleteSchool(schoolId);
  } catch (error) {
    console.error('[schoolManagementService] Error deleting school with grades:', error);
    throw error;
  }
}

/**
 * Get school summary for UI display
 */
export async function getSchoolSummary(schoolId: string): Promise<UISchoolSummary | null> {
  try {
    const school = await schoolRepository.getSchoolWithRelations(schoolId);
    if (!school) return null;

    // Get group and board names
    const group = await groupRepository.getGroupById(school.group_id || '');
    const board = await boardRepository.getBoardById(school.board_id || '');

    // Calculate subject count using existing methods
    let subjectCount = 0;
    for (const grade of school.school_grades || []) {
      const subjects = await schoolRepository.getSchoolGradeSubjectsBySchoolGradeId(grade.id);
      subjectCount += subjects.length;
    }

    // Get actual student and teacher counts using new ProfileRepository methods
    const studentCount = await profileRepository.countUsersBySchoolAndRole(schoolId, 'student');
    const teacherCount = await profileRepository.countUsersBySchoolAndRole(schoolId, 'school_teacher') + 
                        await profileRepository.countUsersBySchoolAndRole(schoolId, 'school_admin');

    return {
      id: school.id,
      title: school.title,
      groupId: school.group_id || '', // ID for foreign key
      groupName: group?.title || 'Unknown Group', // Display text for UI
      boardId: school.board_id || '', // ID for foreign key
      boardName: board?.title || 'Unknown Board', // Display text for UI
      gradeCount: school.school_grades?.length || 0,
      subjectCount: subjectCount,
      studentCount: studentCount,
      teacherCount: teacherCount,
      status: 'active', // Will be implemented when status logic is defined
      onboardedDate: school.created_at,
      // Form fields for editing
      grades: school.school_grades?.map(g => g.grade) || [],
      gradeBoardGradeMap: (school.school_grades || []).reduce((map, g) => {
        if (g.board_grade_id) {
          map[g.grade] = g.board_grade_id;
        }
        return map;
      }, {} as { [grade: number]: string }),
      gradeStatusMap: (school.school_grades || []).reduce((map, g) => {
        map[g.grade] = g.status || 'active';
        return map;
      }, {} as { [grade: number]: 'active' | 'inactive' }),
      contactEmail: school.contact_email || undefined,
      contactPhone: school.contact_phone || undefined,
      address: school.address || undefined,
      logoUrl: school.logo_url || undefined
    };
  } catch (error) {
    console.error('[schoolManagementService] Error getting school summary:', error);
    throw error;
  }
}

/**
 * Get all school summaries for UI display
 */
export async function getAllSchoolSummaries(): Promise<UISchoolSummary[]> {
  try {
    const schools = await schoolRepository.getAllSchoolsWithRelations();
    const summaries: UISchoolSummary[] = [];

    for (const school of schools) {
      const group = await groupRepository.getGroupById(school.group_id || '');
      const board = await boardRepository.getBoardById(school.board_id || '');

      // Calculate subject count using existing methods
      let subjectCount = 0;
      for (const grade of school.school_grades || []) {
        const subjects = await schoolRepository.getSchoolGradeSubjectsBySchoolGradeId(grade.id);
        subjectCount += subjects.length;
      }

      // Get actual student and teacher counts using new ProfileRepository methods
      const studentCount = await profileRepository.countUsersBySchoolAndRole(school.id, 'student');
      const teacherCount = await profileRepository.countUsersBySchoolAndRole(school.id, 'school_teacher') + 
                          await profileRepository.countUsersBySchoolAndRole(school.id, 'school_admin');

      summaries.push({
        id: school.id,
        title: school.title,
        groupId: school.group_id || '', // ID for foreign key
        groupName: group?.title || 'Unknown Group', // Display text for UI
        boardId: school.board_id || '', // ID for foreign key
        boardName: board?.title || 'Unknown Board', // Display text for UI
        gradeCount: school.school_grades?.length || 0,
        subjectCount: subjectCount,
        studentCount: studentCount,
        teacherCount: teacherCount,
        status: 'active', // Will be implemented when status logic is defined
        onboardedDate: school.created_at,
        // Form fields for editing
        grades: school.school_grades?.map(g => g.grade) || [],
        gradeBoardGradeMap: (school.school_grades || []).reduce((map, g) => {
          if (g.board_grade_id) {
            map[g.grade] = g.board_grade_id;
          }
          return map;
        }, {} as { [grade: number]: string }),
        gradeStatusMap: (school.school_grades || []).reduce((map, g) => {
          map[g.grade] = g.status || 'active';
          return map;
        }, {} as { [grade: number]: 'active' | 'inactive' }),
        contactEmail: school.contact_email || undefined,
        contactPhone: school.contact_phone || undefined,
        address: school.address || undefined,
        logoUrl: school.logo_url || undefined
      });
    }

    return summaries;
  } catch (error) {
    console.error('[schoolManagementService] Error getting all school summaries:', error);
    throw error;
  }
}

/**
 * Get all school admins for a school (platform admin only).
 * Returns UI models for display in Manage School Admins.
 */
export async function getSchoolAdminsBySchool(schoolId: string): Promise<UiProfile[]> {
  try {
    const profiles = await profileRepository.getSchoolAdminsBySchool(schoolId);
    return profiles.map(mapDbProfileToUiProfile);
  } catch (error) {
    console.error('[schoolManagementService] Error getting school admins:', error);
    throw error;
  }
}

/**
 * Update a school admin's profile (platform admin only).
 */
export async function updateSchoolAdmin(userId: string, request: UiProfileUpdateRequest): Promise<UiProfile> {
  try {
    const profileData = mapUiProfileUpdateRequestToDbProfile(request);
    const updated = await profileRepository.updateSchoolUser(userId, profileData);
    return mapDbProfileToUiProfile(updated);
  } catch (error) {
    console.error('[schoolManagementService] Error updating school admin:', error);
    throw error;
  }
}

/**
 * Delete a school admin (platform admin only).
 * Removes the profile; auth user cleanup is expected server-side if needed.
 */
export async function deleteSchoolAdmin(userId: string): Promise<void> {
  try {
    await profileRepository.deleteSchoolUserByPlatformAdmin(userId);
  } catch (error) {
    console.error('[schoolManagementService] Error deleting school admin:', error);
    throw error;
  }
}
