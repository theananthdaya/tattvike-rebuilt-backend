import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getRegistrationOptions, completeStudentRegistration, completeParentRegistration } from '@/services/studentRegistrationService';
import type { UICompleteStudentRegistrationRequest, UICompleteParentRegistrationRequest } from '@/lib/types/uiModels';

export const REGISTRATION_OPTIONS_QUERY_KEY = ['registration-options'];

export function useRegistrationOptions() {
  return useQuery({
    queryKey: REGISTRATION_OPTIONS_QUERY_KEY,
    queryFn: getRegistrationOptions,
    staleTime: 1000 * 60 * 5
  });
}

export function useCompleteStudentRegistration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: UICompleteStudentRegistrationRequest) => completeStudentRegistration(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    }
  });
}

export function useCompleteParentRegistration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: UICompleteParentRegistrationRequest) => completeParentRegistration(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    }
  });
}
