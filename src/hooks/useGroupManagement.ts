import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  getAllGroupsWithRelations,
  getGroupWithRelations,
  createGroup,
  updateGroup,
  deleteGroup,
  getAllGroupSummaries,
  getGroupSummary
} from '@/services/groupManagementService';
import { UIGroupCreateRequest, UIGroupUpdateRequest } from '@/lib/types/uiModels';

/**
 * Hook for managing groups
 * Provides React Query integration for group CRUD operations
 */
export function useGroupManagement() {
  const queryClient = useQueryClient();

  // Get all groups with relations
  const { 
    data: groups = [], 
    isLoading: isLoadingGroups, 
    error: groupsError,
    refetch: refetchGroups
  } = useQuery({
    queryKey: ['groups-with-relations'],
    queryFn: getAllGroupsWithRelations,
  });

  // Get all group summaries
  const { 
    data: groupSummaries = [], 
    isLoading: isLoadingGroupSummaries, 
    error: groupSummariesError
  } = useQuery({
    queryKey: ['group-summaries'],
    queryFn: getAllGroupSummaries,
  });

  // Create group mutation
  const createGroupMutation = useMutation({
    mutationFn: createGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups-with-relations'] });
      queryClient.invalidateQueries({ queryKey: ['group-summaries'] });
      toast.success('Group created successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to create group:', error);
      toast.error(`Failed to create group: ${error.message}`);
    }
  });

  // Update group mutation
  const updateGroupMutation = useMutation({
    mutationFn: ({ groupId, request }: { groupId: string; request: UIGroupUpdateRequest }) =>
      updateGroup(groupId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups-with-relations'] });
      queryClient.invalidateQueries({ queryKey: ['group-summaries'] });
      toast.success('Group updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update group:', error);
      toast.error(`Failed to update group: ${error.message}`);
    }
  });

  // Delete group mutation
  const deleteGroupMutation = useMutation({
    mutationFn: deleteGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups-with-relations'] });
      queryClient.invalidateQueries({ queryKey: ['group-summaries'] });
      toast.success('Group deleted successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to delete group:', error);
      toast.error(`Failed to delete group: ${error.message}`);
    }
  });

  // Get single group summary
  const getGroupSummaryData = async (groupId: string) => {
    try {
      return await getGroupSummary(groupId);
    } catch (error) {
      console.error('Failed to get group summary:', error);
      return null;
    }
  };

  return {
    // Data
    groups,
    groupSummaries,
    
    // Loading states
    isLoadingGroups,
    isLoadingGroupSummaries,
    isCreatingGroup: createGroupMutation.isPending,
    isUpdatingGroup: updateGroupMutation.isPending,
    isDeletingGroup: deleteGroupMutation.isPending,
    
    // Error states
    groupsError,
    groupSummariesError,
    
    // Mutations
    createGroupMutation,
    updateGroupMutation,
    deleteGroupMutation,
    
    // Actions
    createGroup: createGroupMutation.mutate,
    updateGroup: updateGroupMutation.mutate,
    deleteGroup: deleteGroupMutation.mutate,
    getGroupSummary: getGroupSummaryData,
    refetchGroups
  };
}

/**
 * Hook for getting a single group with relations
 */
export function useGroupWithRelations(groupId: string) {
  const { 
    data: group, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['group-with-relations', groupId],
    queryFn: () => getGroupWithRelations(groupId),
    enabled: !!groupId,
  });

  return {
    group,
    isLoading,
    error,
    refetch
  };
}

/**
 * Hook for getting a single group summary
 */
export function useGroupSummary(groupId: string) {
  const { 
    data: groupSummary, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['group-summary', groupId],
    queryFn: () => getGroupSummary(groupId),
    enabled: !!groupId,
  });

  return {
    groupSummary,
    isLoading,
    error,
    refetch
  };
}
