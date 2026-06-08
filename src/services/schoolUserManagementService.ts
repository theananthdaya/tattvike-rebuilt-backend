import { profileRepository } from '@/repositories/implementations/ProfileRepositoryImpl';
import { Profiles } from '@/lib/types/dataModels';
import { createUser } from './profileService';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import { subjectRepository } from '@/repositories/implementations/SubjectRepositoryImpl';
import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { UISchoolTeacherSummary, UiProfile, UiProfileCreateRequest, UiProfileUpdateRequest, UISchoolSubject } from '@/lib/types/uiModels';
import { 
  mapDbProfileToUiProfile,
  mapDbProfileToUISchoolTeacherSummary,
  mapUiProfileUpdateRequestToDbProfile,
  mapDbSchoolGradeSubjectToUISchoolSubject
} from '@/lib/utils/dataMappers';

/**
 * Service for managing school users (school teachers and students)
 * Used by School Admin role
 * Returns UI models (not data models) following project patterns
 */

/**
 * Get all school teachers for a school with subject assignment count (UI model)
 * Returns summary with assignedSubjects count (not full list for performance)
 */
export async function getSchoolTeachers(schoolId: string): Promise<UISchoolTeacherSummary[]> {
  try {
    const teachers = await profileRepository.getSchoolTeachersBySchool(schoolId);
    
    // Create UI models with subject assignment count
    const teacherSummaries: UISchoolTeacherSummary[] = [];
    
    for (const teacher of teachers) {
      // Get subject assignments for this teacher (count only for summary)
      const teacherSubjects = await subjectRepository.getSubjectsByTeacherId(teacher.id);
      
      // Use data mapper to convert DB model to UI model
      const teacherSummary = mapDbProfileToUISchoolTeacherSummary(teacher);
      
      // Populate teacher-specific fields (business logic)
      teacherSummary.assignedSubjects = teacherSubjects.length;
      
      teacherSummaries.push(teacherSummary);
    }
    
    return teacherSummaries;
  } catch (error) {
    console.error('[schoolUserManagementService] Error getting school teachers:', error);
    throw error;
  }
}

/**
 * Get school teacher details with all assigned subjects (UI model)
 * Returns UISchoolTeacherSummary with assignedSchoolSubjects populated
 */
export async function getSchoolTeacherDetails(teacherId: string): Promise<UISchoolTeacherSummary | null> {
  try {
    const teacher = await profileRepository.getProfile(teacherId);
    if (!teacher || teacher.role !== 'school_teacher') return null;
    
    // Get all subject assignments for this teacher
    const teacherSubjects = await subjectRepository.getSubjectsByTeacherId(teacherId);
    const assignedSubjects: UISchoolSubject[] = [];
    
    for (const subjectAssignment of teacherSubjects) {
      const schoolGrade = await schoolRepository.getSchoolGradeById(subjectAssignment.school_grade_id || '');
      
      if (schoolGrade && subjectAssignment.board_grade_subject_id) {
        const boardSubject = await boardRepository.getBoardGradeSubjectById(subjectAssignment.board_grade_subject_id);
        
        if (boardSubject) {
          // Use data mapper to convert DB models to UI model
          assignedSubjects.push(
            mapDbSchoolGradeSubjectToUISchoolSubject(subjectAssignment, schoolGrade, boardSubject)
          );
        }
      }
    }
    
    // Use data mapper to convert DB model to UI model
    const teacherSummary = mapDbProfileToUISchoolTeacherSummary(teacher);
    
    // Populate teacher-specific fields (business logic)
    teacherSummary.assignedSubjects = assignedSubjects.length;
    teacherSummary.assignedSchoolSubjects = assignedSubjects;
    
    return teacherSummary;
  } catch (error) {
    console.error('[schoolUserManagementService] Error getting school teacher details:', error);
    throw error;
  }
}

/**
 * Get assigned subjects for school teacher (status='in_use' or 'assigned')
 * Returns list of UISchoolSubject with board subject details populated
 * Includes both 'assigned' and 'in_use' status subjects for teaching schedule management
 */
export async function getSchoolTeacherAssignedSubjects(teacherId: string): Promise<UISchoolSubject[]> {
  try {
    // Get all subject assignments for this teacher
    const teacherSubjects = await subjectRepository.getSubjectsByTeacherId(teacherId);
    const assignedSubjects: UISchoolSubject[] = [];
    
    // Filter to 'in_use' or 'assigned' status (both are valid for teaching schedule)
    const activeSubjects = teacherSubjects.filter(
      subject => subject.status === 'in_use' || subject.status === 'assigned'
    );
    
    for (const subjectAssignment of activeSubjects) {
      const schoolGrade = await schoolRepository.getSchoolGradeById(subjectAssignment.school_grade_id || '');
      
      if (schoolGrade && subjectAssignment.board_grade_subject_id) {
        const boardSubject = await boardRepository.getBoardGradeSubjectById(subjectAssignment.board_grade_subject_id);
        
        if (boardSubject) {
          // Use data mapper to convert DB models to UI model
          assignedSubjects.push(
            mapDbSchoolGradeSubjectToUISchoolSubject(subjectAssignment, schoolGrade, boardSubject)
          );
        }
      }
    }
    
    return assignedSubjects;
  } catch (error) {
    console.error('[schoolUserManagementService] Error getting school teacher assigned subjects:', error);
    throw error;
  }
}

/**
 * Get all students for a school (UI model)
 * Returns UiProfile[] since students have no additional fields
 */
export async function getStudents(schoolId: string): Promise<UiProfile[]> {
  try {
    const students = await profileRepository.getStudentsBySchool(schoolId);
    
    // Use data mapper to convert DB models to UI models
    return students.map(student => mapDbProfileToUiProfile(student));
  } catch (error) {
    console.error('[schoolUserManagementService] Error getting students:', error);
    throw error;
  }
}

/**
 * Create a school teacher
 * @param schoolId - School ID for the teacher
 * @param request - UiProfileCreateRequest (UI model) with teacher fields
 * @returns UiProfile (UI model)
 * Note: Subject assignments are done separately via assignSubjectToTeacher
 */
export async function createSchoolTeacher(
  schoolId: string,
  request: UiProfileCreateRequest
): Promise<UiProfile> {
  try {
    if (!request.first_name?.trim() || !request.last_name?.trim() || !request.contact_email?.trim()) {
      throw new Error('First name, last name, and email are required');
    }

    // Ensure role is school_teacher and school_id is set
    const createRequest: UiProfileCreateRequest = {
      ...request,
      role: 'school_teacher',
      school_id: schoolId,
      grade: null // Teachers don't have grade
    };

    // Create the teacher profile
    return await createUser(createRequest);
  } catch (error) {
    console.error('[schoolUserManagementService] Error creating school teacher:', error);
    throw error;
  }
}

/**
 * Create a student
 * @param schoolId - School ID for the student
 * @param request - UiProfileCreateRequest (UI model) with student fields including grade
 * @returns UiProfile (UI model)
 */
export async function createStudent(
  schoolId: string,
  request: UiProfileCreateRequest
): Promise<UiProfile> {
  try {
    if (!request.first_name?.trim() || !request.last_name?.trim() || !request.contact_email?.trim()) {
      throw new Error('First name, last name, and email are required');
    }

    if (!request.grade || request.grade < 1 || request.grade > 12) {
      throw new Error('Grade must be between 1 and 12');
    }

    // Ensure role is student and school_id is set
    const createRequest: UiProfileCreateRequest = {
      ...request,
      role: 'student',
      school_id: schoolId
    };

    return await createUser(createRequest);
  } catch (error) {
    console.error('[schoolUserManagementService] Error creating student:', error);
    throw error;
  }
}

/**
 * Update a school user (teacher or student)
 * @param userId - ID of user to update
 * @param request - UiProfileUpdateRequest (UI model)
 * @returns UiProfile (UI model)
 * Note: Subject assignments are managed separately via assignSubjectToTeacher/unassignSubjectFromTeacher
 */
export async function updateSchoolUser(
  userId: string,
  request: UiProfileUpdateRequest
): Promise<UiProfile> {
  try {
    // Use data mapper to convert UI model to data model
    const profileData = mapUiProfileUpdateRequestToDbProfile(request);

    const updatedProfile = await profileRepository.updateSchoolUser(userId, profileData);

    // Map data model to UI model
    return mapDbProfileToUiProfile(updatedProfile);
  } catch (error) {
    console.error('[schoolUserManagementService] Error updating school user:', error);
    throw error;
  }
}

/**
 * Assign a subject to a school teacher
 * @param teacherId - ID of the teacher
 * @param schoolGradeSubjectId - ID of the school grade subject to assign
 */
export async function assignSubjectToTeacher(
  teacherId: string,
  schoolGradeSubjectId: string
): Promise<void> {
  try {
    // Check if subject is already assigned to another teacher
    const existingSubject = await schoolRepository.getSchoolGradeSubjectById(schoolGradeSubjectId);
    if (existingSubject?.teacher_id && existingSubject.teacher_id !== teacherId) {
      throw new Error('This subject is already assigned to another teacher');
    }

    // Assign teacher to subject
    await schoolRepository.updateSchoolGradeSubject(schoolGradeSubjectId, {
      teacher_id: teacherId
    });
  } catch (error) {
    console.error('[schoolUserManagementService] Error assigning subject to teacher:', error);
    throw error;
  }
}

/**
 * Unassign a subject from a school teacher
 * @param teacherId - ID of the teacher
 * @param schoolGradeSubjectId - ID of the school grade subject to unassign
 */
export async function unassignSubjectFromTeacher(
  teacherId: string,
  schoolGradeSubjectId: string
): Promise<void> {
  try {
    // Verify the subject is assigned to this teacher
    const subject = await schoolRepository.getSchoolGradeSubjectById(schoolGradeSubjectId);
    if (subject?.teacher_id !== teacherId) {
      throw new Error('This subject is not assigned to this teacher');
    }

    // Remove teacher assignment
    await schoolRepository.updateSchoolGradeSubject(schoolGradeSubjectId, {
      teacher_id: null
    });
  } catch (error) {
    console.error('[schoolUserManagementService] Error unassigning subject from teacher:', error);
    throw error;
  }
}

/**
 * Get available subjects for assignment to a teacher (subjects not assigned to any teacher)
 * @param schoolId - School ID
 * @returns Array of available subjects with grade and subject name
 */
export async function getAvailableSubjectsForAssignment(schoolId: string): Promise<UISchoolSubject[]> {
  try {
    const schoolGrades = await schoolRepository.getSchoolGrades(schoolId);
    const availableSubjects: UISchoolSubject[] = [];

    for (const schoolGrade of schoolGrades) {
      const schoolGradeSubjects = await schoolRepository.getSchoolGradeSubjectsBySchoolGradeId(schoolGrade.id);
      
      // Filter subjects that don't have a teacher assigned
      const unassignedSubjects = schoolGradeSubjects.filter(sgs => !sgs.teacher_id);

      for (const subject of unassignedSubjects) {
        if (subject.board_grade_subject_id) {
          const boardSubject = await boardRepository.getBoardGradeSubjectById(subject.board_grade_subject_id);
          
          if (boardSubject) {
            // Use data mapper to convert DB models to UI model
            availableSubjects.push(
              mapDbSchoolGradeSubjectToUISchoolSubject(subject, schoolGrade, boardSubject)
            );
          }
        }
      }
    }

    return availableSubjects;
  } catch (error) {
    console.error('[schoolUserManagementService] Error getting available subjects:', error);
    throw error;
  }
}

/**
 * Delete a school user (teacher or student)
 */
export async function deleteSchoolUser(userId: string): Promise<void> {
  try {
    await profileRepository.deleteSchoolUser(userId);
  } catch (error) {
    console.error('[schoolUserManagementService] Error deleting school user:', error);
    throw error;
  }
}

