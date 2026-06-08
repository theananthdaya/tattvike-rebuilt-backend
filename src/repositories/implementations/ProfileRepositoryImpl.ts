import { ProfileRepository } from '../interfaces/ProfileRepository';
import { supabase } from '@/lib/supabase';
import { Profiles, UserRole } from '@/lib/types/dataModels';

export class ProfileRepositoryImpl implements ProfileRepository {
  async getProfile(userId: string): Promise<Profiles | undefined> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error || !data) return undefined;
    return data as Profiles;
  }

  async getProfilesBySchool(schoolId: string): Promise<Profiles[]> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('school_id', schoolId);

      if (error) {
        console.error('[ProfileRepository] Error retrieving profiles by school:', error);
        return [];
      }

      return data as Profiles[];
    } catch (error) {
      console.error('[ProfileRepository] Error retrieving profiles by school:', error);
      return [];
    }
  }

  async countUsersBySchoolAndRole(schoolId: string, role: UserRole): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', schoolId)
        .eq('role', role);

      if (error) {
        console.error('[ProfileRepository] Error counting users by school and role:', error);
        return 0;
      }

      return count || 0;
    } catch (error) {
      console.error('[ProfileRepository] Error counting users by school and role:', error);
      return 0;
    }
  }

  // Platform Teacher management methods
  async getAllPlatformTeachers(): Promise<Profiles[]> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'platform_teacher')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[ProfileRepository] Error retrieving platform teachers:', error);
        return [];
      }

      return data as Profiles[];
    } catch (error) {
      console.error('[ProfileRepository] Error retrieving platform teachers:', error);
      return [];
    }
  }

  async getPlatformTeacherById(id: string): Promise<Profiles | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .eq('role', 'platform_teacher')
        .single();

      if (error || !data) {
        console.error('[ProfileRepository] Error retrieving platform teacher by ID:', error);
        return null;
      }

      return data as Profiles;
    } catch (error) {
      console.error('[ProfileRepository] Error retrieving platform teacher by ID:', error);
      return null;
    }
  }

  async createPlatformTeacher(profileData: Partial<Profiles>): Promise<Profiles> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .insert([{
          ...profileData,
          role: 'platform_teacher',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('[ProfileRepository] Error creating platform teacher:', error);
        throw error;
      }

      return data as Profiles;
    } catch (error) {
      console.error('[ProfileRepository] Error creating platform teacher:', error);
      throw error;
    }
  }

  async updatePlatformTeacher(id: string, profileData: Partial<Profiles>): Promise<Profiles> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          ...profileData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .eq('role', 'platform_teacher')
        .select()
        .single();

      if (error) {
        console.error('[ProfileRepository] Error updating platform teacher:', error);
        throw error;
      }

      return data as Profiles;
    } catch (error) {
      console.error('[ProfileRepository] Error updating platform teacher:', error);
      throw error;
    }
  }

  async deletePlatformTeacher(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id)
        .eq('role', 'platform_teacher');

      if (error) {
        console.error('[ProfileRepository] Error deleting platform teacher:', error);
        throw error;
      }
    } catch (error) {
      console.error('[ProfileRepository] Error deleting platform teacher:', error);
      throw error;
    }
  }

  async getPlatformTeachersByStatus(status: string): Promise<Profiles[]> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'platform_teacher')
        .eq('status', status)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[ProfileRepository] Error retrieving platform teachers by status:', error);
        return [];
      }

      return data as Profiles[];
    } catch (error) {
      console.error('[ProfileRepository] Error retrieving platform teachers by status:', error);
      return [];
    }
  }

  async getProfileByUsername(username: string): Promise<Profiles | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();

      if (error || !data) {
        return null;
      }

      return data as Profiles;
    } catch (error) {
      console.error('[ProfileRepository] Error retrieving profile by username:', error);
      return null;
    }
  }

  async getProfileByEmail(email: string): Promise<Profiles | null> {
    try {
      // Note: In our system, username is set to email during user creation
      // So we can query profiles by username to find by email
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', email)
        .single();

      if (error || !data) {
        return null;
      }

      return data as Profiles;
    } catch (error) {
      console.error('[ProfileRepository] Error retrieving profile by email:', error);
      return null;
    }
  }
   

  async getSchoolTeachersBySchool(schoolId: string): Promise<Profiles[]> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('school_id', schoolId)
        .eq('role', 'school_teacher')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[ProfileRepository] Error retrieving school teachers:', error);
        return [];
      }

      return data as Profiles[];
    } catch (error) {
      console.error('[ProfileRepository] Error retrieving school teachers:', error);
      return [];
    }
  }

  async getSchoolAdminsBySchool(schoolId: string): Promise<Profiles[]> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('school_id', schoolId)
        .eq('role', 'school_admin')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[ProfileRepository] Error retrieving school admins:', error);
        return [];
      }

      return data as Profiles[];
    } catch (error) {
      console.error('[ProfileRepository] Error retrieving school admins:', error);
      return [];
    }
  }

  async getStudentsBySchool(schoolId: string): Promise<Profiles[]> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('school_id', schoolId)
        .eq('role', 'student')
        .order('grade', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[ProfileRepository] Error retrieving students:', error);
        return [];
      }

      return data as Profiles[];
    } catch (error) {
      console.error('[ProfileRepository] Error retrieving students:', error);
      return [];
    }
  }

  async updateSchoolUser(id: string, profileData: Partial<Profiles>): Promise<Profiles> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          ...profileData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[ProfileRepository] Error updating school user:', error);
        throw error;
      }

      return data as Profiles;
    } catch (error) {
      console.error('[ProfileRepository] Error updating school user:', error);
      throw error;
    }
  }

  async deleteSchoolUser(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id)
        .in('role', ['school_teacher', 'student']);

      if (error) {
        console.error('[ProfileRepository] Error deleting school user:', error);
        throw error;
      }
    } catch (error) {
      console.error('[ProfileRepository] Error deleting school user:', error);
      throw error;
    }
  }

  /** Platform admin only: delete a school user (teacher, student, or school_admin). */
  async deleteSchoolUserByPlatformAdmin(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId)
        .in('role', ['school_teacher', 'student', 'school_admin']);

      if (error) {
        console.error('[ProfileRepository] Error deleting school user by platform admin:', error);
        throw error;
      }
    } catch (error) {
      console.error('[ProfileRepository] Error deleting school user by platform admin:', error);
      throw error;
    }
  }
  async updateProfile(userId: string, profileData: Partial<Profiles>): Promise<Profiles> {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        ...profileData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('[ProfileRepository] Error updating profile:', error);
      throw error;
    }

    return data as Profiles;
  }
}

export const profileRepository = new ProfileRepositoryImpl(); 