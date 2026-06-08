import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from './useAuth';
import {
  getMaturityProfile,
  initializeMaturityProfileFromGrade,
  calibrateFromDiagnostic,
  calibrateFromWritingSample,
} from '@/services/maturityProfileService';
import { UIStudentMaturityProfile } from '@/lib/types/uiModels';

/**
 * Hook for managing student maturity profile
 * Handles profile retrieval, initialization, and calibration
 */
export function useMaturityProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id;

  // Get maturity profile
  const {
    data: maturityProfile,
    isLoading: isLoadingProfile,
    error: profileError,
    refetch: refetchProfile,
  } = useQuery<UIStudentMaturityProfile | null>({
    queryKey: ['student-maturity-profile', userId],
    queryFn: () => {
      if (!userId) return null;
      return getMaturityProfile(userId);
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Initialize from grade mutation
  const initializeFromGradeMutation = useMutation({
    mutationFn: () => {
      if (!userId) throw new Error('User not authenticated');
      return initializeMaturityProfileFromGrade(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-maturity-profile', userId] });
      toast.success('Maturity profile initialized');
    },
    onError: (error: Error) => {
      console.error('Failed to initialize maturity profile:', error);
      toast.error(`Failed to initialize profile: ${error.message}`);
    },
  });

  // Calibrate from diagnostic mutation
  const calibrateFromDiagnosticMutation = useMutation({
    mutationFn: (diagnosticData: {
      responses: string[];
      avgResponseLength: number;
      vocabularyComplexity: 'basic' | 'intermediate' | 'advanced';
    }) => {
      if (!userId) throw new Error('User not authenticated');
      return calibrateFromDiagnostic(userId, diagnosticData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-maturity-profile', userId] });
      toast.success('Maturity profile calibrated from diagnostic');
    },
    onError: (error: Error) => {
      console.error('Failed to calibrate from diagnostic:', error);
      toast.error(`Failed to calibrate: ${error.message}`);
    },
  });

  // Calibrate from writing sample mutation
  const calibrateFromWritingSampleMutation = useMutation({
    mutationFn: (sampleText: string) => {
      if (!userId) throw new Error('User not authenticated');
      return calibrateFromWritingSample(userId, sampleText);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-maturity-profile', userId] });
      toast.success('Maturity profile calibrated from writing sample');
    },
    onError: (error: Error) => {
      console.error('Failed to calibrate from writing sample:', error);
      toast.error(`Failed to calibrate: ${error.message}`);
    },
  });

  return {
    // Data
    maturityProfile,
    
    // Loading states
    isLoadingProfile,
    isInitializing: initializeFromGradeMutation.isPending,
    isCalibrating: calibrateFromDiagnosticMutation.isPending || calibrateFromWritingSampleMutation.isPending,
    
    // Error states
    profileError,
    
    // Actions
    initializeFromGrade: () => initializeFromGradeMutation.mutateAsync(),
    calibrateFromDiagnostic: (diagnosticData: {
      responses: string[];
      avgResponseLength: number;
      vocabularyComplexity: 'basic' | 'intermediate' | 'advanced';
    }) => calibrateFromDiagnosticMutation.mutateAsync(diagnosticData),
    calibrateFromWritingSample: (sampleText: string) =>
      calibrateFromWritingSampleMutation.mutateAsync(sampleText),
    refetchProfile,
  };
}


