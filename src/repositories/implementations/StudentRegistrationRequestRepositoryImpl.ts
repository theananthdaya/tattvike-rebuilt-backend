import { supabase } from '@/lib/supabase';
import { StudentRegistrationRequest } from '@/lib/types/dataModels';
import { StudentRegistrationRequestRepository } from '../interfaces/StudentRegistrationRequestRepository';

export class StudentRegistrationRequestRepositoryImpl implements StudentRegistrationRequestRepository {
  async create(request: Partial<StudentRegistrationRequest>): Promise<StudentRegistrationRequest> {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('student_registration_request')
      .insert({
        user_id: request.user_id ?? null,
        school_id: request.school_id!,
        requested_grade: request.requested_grade!,
        status: request.status ?? 'pending',
        requested_at: request.requested_at ?? now,
        email: request.email ?? null,
        first_name: request.first_name ?? null,
        last_name: request.last_name ?? null,
        created_at: now,
        updated_at: now
      })
      .select()
      .single();

    if (error) throw error;
    return data as StudentRegistrationRequest;
  }

  async getPendingBySchoolId(schoolId: string): Promise<StudentRegistrationRequest[]> {
    const { data, error } = await supabase
      .from('student_registration_request')
      .select('*')
      .eq('school_id', schoolId)
      .eq('status', 'pending')
      .order('requested_at', { ascending: false });

    if (error) throw error;
    return (data ?? []) as StudentRegistrationRequest[];
  }

  async getById(id: string): Promise<StudentRegistrationRequest | null> {
    const { data, error } = await supabase
      .from('student_registration_request')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data as StudentRegistrationRequest | null;
  }

  async updateStatus(
    id: string,
    status: 'approved' | 'rejected',
    reviewedBy: string
  ): Promise<StudentRegistrationRequest> {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('student_registration_request')
      .update({
        status,
        reviewed_at: now,
        reviewed_by: reviewedBy,
        updated_at: now
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as StudentRegistrationRequest;
  }

  async getByUserId(userId: string): Promise<StudentRegistrationRequest | null> {
    const { data, error } = await supabase
      .from('student_registration_request')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'pending')
      .maybeSingle();

    if (error) throw error;
    return data as StudentRegistrationRequest | null;
  }
}

export const studentRegistrationRequestRepository = new StudentRegistrationRequestRepositoryImpl();
