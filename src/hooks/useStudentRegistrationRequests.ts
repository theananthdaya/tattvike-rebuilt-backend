import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getPendingRequestsForSchool,
  approveRequest,
  rejectRequest
} from '@/services/studentRegistrationRequestService';

export function useStudentRegistrationRequests(schoolId: string | undefined, schoolAdminUserId: string | undefined) {
  const queryClient = useQueryClient();
  const queryKey = ['student-registration-requests', schoolId];

  const { data: requests = [], isLoading } = useQuery({
    queryKey,
    queryFn: () => getPendingRequestsForSchool(schoolId!),
    enabled: !!schoolId
  });

  const approveMutation = useMutation({
    mutationFn: (requestId: string) => approveRequest(requestId, schoolAdminUserId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['school-users'] });
    }
  });

  const rejectMutation = useMutation({
    mutationFn: (requestId: string) => rejectRequest(requestId, schoolAdminUserId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    }
  });

  return {
    requests,
    isLoading,
    approveRequest: approveMutation.mutateAsync,
    rejectRequest: rejectMutation.mutateAsync,
    isApproving: approveMutation.isPending,
    isRejecting: rejectMutation.isPending
  };
}
