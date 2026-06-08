import { StudentRegistrationRequest } from '@/lib/types/dataModels';

export interface StudentRegistrationRequestRepository {
  create(request: Partial<StudentRegistrationRequest>): Promise<StudentRegistrationRequest>;
  getPendingBySchoolId(schoolId: string): Promise<StudentRegistrationRequest[]>;
  getById(id: string): Promise<StudentRegistrationRequest | null>;
  updateStatus(
    id: string,
    status: 'approved' | 'rejected',
    reviewedBy: string
  ): Promise<StudentRegistrationRequest>;
  getByUserId(userId: string): Promise<StudentRegistrationRequest | null>;
}
