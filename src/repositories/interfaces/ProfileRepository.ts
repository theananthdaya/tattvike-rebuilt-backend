import { Profiles, UserRole } from '@/lib/types/dataModels';

export interface ProfileRepository {
  getProfile(userId: string): Promise<Profiles | undefined>;
  
  // New methods for school management
  getProfilesBySchool(schoolId: string): Promise<Profiles[]>;
  countUsersBySchoolAndRole(schoolId: string, role: UserRole): Promise<number>;
  
  // Platform Teacher management methods
  getAllPlatformTeachers(): Promise<Profiles[]>;
  getPlatformTeacherById(id: string): Promise<Profiles | null>;
  createPlatformTeacher(profileData: Partial<Profiles>): Promise<Profiles>;
  updatePlatformTeacher(id: string, profileData: Partial<Profiles>): Promise<Profiles>;
  deletePlatformTeacher(id: string): Promise<void>;
  getPlatformTeachersByStatus(status: string): Promise<Profiles[]>;
  getProfileByUsername(username: string): Promise<Profiles | null>;
  getProfileByEmail(email: string): Promise<Profiles | null>;
  
  // School user management methods
  getSchoolTeachersBySchool(schoolId: string): Promise<Profiles[]>;
  getSchoolAdminsBySchool(schoolId: string): Promise<Profiles[]>;
  getStudentsBySchool(schoolId: string): Promise<Profiles[]>;
  updateSchoolUser(id: string, profileData: Partial<Profiles>): Promise<Profiles>;
  deleteSchoolUser(id: string): Promise<void>;
  /** Platform admin only: delete a school user (teacher, student, or school_admin). */
  deleteSchoolUserByPlatformAdmin(userId: string): Promise<void>;

  /** Update editable profile fields for any user (self-update). */
  updateProfile(userId: string, profileData: Partial<Profiles>): Promise<Profiles>;
} 