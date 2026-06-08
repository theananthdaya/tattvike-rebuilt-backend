import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  getAllSchoolsWithRelations,
  getSchoolWithRelations,
  createSchoolWithGrades,
  updateSchoolWithGrades,
  deleteSchoolWithGrades,
  getAllSchoolSummaries,
  getSchoolSummary,
  getSchoolAdminsBySchool,
  updateSchoolAdmin,
  deleteSchoolAdmin
} from '@/services/schoolManagementService';
import { UISchoolCreateRequest, UISchoolUpdateRequest, UiProfile, UiProfileUpdateRequest } from '@/lib/types/uiModels';

/**
 * Hook for managing schools
 * Provides React Query integration for school CRUD operations
 */
export function useSchoolManagement() {
  const queryClient = useQueryClient();

  // Get all schools with relations
  const { 
    data: schools = [], 
    isLoading: isLoadingSchools, 
    error: schoolsError,
    refetch: refetchSchools
  } = useQuery({
    queryKey: ['schools-with-relations'],
    queryFn: getAllSchoolsWithRelations,
  });

  // Get all school summaries
  const { 
    data: schoolSummaries = [], 
    isLoading: isLoadingSchoolSummaries, 
    error: schoolSummariesError,
    refetch: refetchSchoolSummaries
  } = useQuery({
    queryKey: ['school-summaries'],
    queryFn: getAllSchoolSummaries,
  });

  // Create school mutation
  const createSchoolMutation = useMutation({
    mutationFn: (request: UISchoolCreateRequest) => createSchoolWithGrades(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schools-with-relations'] });
      queryClient.invalidateQueries({ queryKey: ['school-summaries'] });
      toast.success('School onboarded successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to onboard school:', error);
      toast.error(`Failed to onboard school: ${error.message}`);
    }
  });

  // Update school mutation
  const updateSchoolMutation = useMutation({
    mutationFn: ({ schoolId, request }: { schoolId: string; request: UISchoolUpdateRequest }) => 
      updateSchoolWithGrades(schoolId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schools-with-relations'] });
      queryClient.invalidateQueries({ queryKey: ['school-summaries'] });
      toast.success('School updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update school:', error);
      toast.error(`Failed to update school: ${error.message}`);
    }
  });

  // Delete school mutation
  const deleteSchoolMutation = useMutation({
    mutationFn: deleteSchoolWithGrades,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schools-with-relations'] });
      queryClient.invalidateQueries({ queryKey: ['school-summaries'] });
      toast.success('School deleted successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to delete school:', error);
      toast.error(`Failed to delete school: ${error.message}`);
    }
  });

  return {
    // Schools data
    schools,
    schoolSummaries,
    
    // Loading states
    isLoadingSchools,
    isLoadingSchoolSummaries,
    
    // Error states
    schoolsError,
    schoolSummariesError,
    
    // Mutations
    createSchool: createSchoolMutation.mutate,
    updateSchool: updateSchoolMutation.mutate,
    deleteSchool: deleteSchoolMutation.mutate,
    
    // Mutation states
    isCreatingSchool: createSchoolMutation.isPending,
    isUpdatingSchool: updateSchoolMutation.isPending,
    isDeletingSchool: deleteSchoolMutation.isPending,
    
    // Refetch functions
    refetchSchools,
    refetchSchoolSummaries,
  };
}

/**
 * Hook for getting a single school with relations
 */
export function useSchoolWithRelations(schoolId: string) {
  const { 
    data: school, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['school-with-relations', schoolId],
    queryFn: () => getSchoolWithRelations(schoolId),
    enabled: !!schoolId,
  });

  return {
    school,
    isLoading,
    error,
    refetch
  };
}

/**
 * Hook for getting a single school summary
 */
export function useSchoolSummary(schoolId: string) {
  const { 
    data: schoolSummary, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['school-summary', schoolId],
    queryFn: () => getSchoolSummary(schoolId),
    enabled: !!schoolId,
  });

  return {
    schoolSummary,
    isLoading,
    error,
    refetch
  };
}

/**
 * Hook for managing school admins of a school (platform admin only).
 * Use when the Manage School Admins dialog is open for a given school.
 */
export function useSchoolAdmins(schoolId: string | null) {
  const queryClient = useQueryClient();

  const { 
    data: admins = [], 
    isLoading: isLoadingAdmins, 
    error: adminsError,
    refetch: refetchAdmins
  } = useQuery({
    queryKey: ['school-admins', schoolId],
    queryFn: () => getSchoolAdminsBySchool(schoolId!),
    enabled: !!schoolId,
  });

  const updateAdminMutation = useMutation({
    mutationFn: ({ userId, request }: { userId: string; request: UiProfileUpdateRequest }) =>
      updateSchoolAdmin(userId, request),
    onSuccess: (_data: UiProfile) => {
      queryClient.invalidateQueries({ queryKey: ['school-admins', schoolId] });
      queryClient.invalidateQueries({ queryKey: ['school-summaries'] });
      toast.success('School admin updated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update school admin: ${error.message}`);
    }
  });

  const deleteAdminMutation = useMutation({
    mutationFn: deleteSchoolAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['school-admins', schoolId] });
      queryClient.invalidateQueries({ queryKey: ['school-summaries'] });
      toast.success('School admin removed');
    },
    onError: (error: Error) => {
      toast.error(`Failed to remove school admin: ${error.message}`);
    }
  });

  return {
    admins,
    isLoadingAdmins,
    adminsError,
    refetchAdmins,
    updateAdmin: updateAdminMutation.mutate,
    deleteAdmin: deleteAdminMutation.mutate,
    isUpdatingAdmin: updateAdminMutation.isPending,
    isDeletingAdmin: deleteAdminMutation.isPending,
  };
}
