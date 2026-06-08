import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  getAllPlatformTeachers,
  getPlatformTeacherDetails,
  createPlatformTeacher,
  updatePlatformTeacher,
  deletePlatformTeacher,
  assignSubjectToTeacher,
  unassignSubjectFromTeacher,
  getAvailableSubjectsForAssignment,
  getAvailableSubjectsForTeacher,
  getPlatformTeacherStats,
  bulkAssignSubjects,
  bulkUnassignSubjects
} from '@/services/platformTeacherManagementService';
import { 
  UIPlatformTeacherSummary, 
  UiProfile,
  UiProfileCreateRequest,
  UiProfileUpdateRequest,
  UIPlatformTeacherStats,
  UIAssignedBoardSubject,
  UIBoardSubject,
  UIBoardSubjectSummary
} from '@/lib/types/uiModels';
import { useAuth } from '@/hooks/useAuth';

/**
 * Custom hook for Platform Teacher Management functionality
 * Uses React Query for data fetching and caching (following the same pattern as useSubjectManagement and useBoardManagement)
 */
export function usePlatformTeacherManagement() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  // Track selected teacher ID for the details query
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);

  // Get all platform teachers (React Query)
  const {
    data: platformTeachers = [],
    isLoading: isLoadingTeachers,
    error: teachersError,
    refetch: refetchPlatformTeachers
  } = useQuery<UIPlatformTeacherSummary[]>({
    queryKey: ['platform-teachers'],
    queryFn: getAllPlatformTeachers,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Get platform teacher details (React Query) - enabled when selectedTeacherId is set
  // Returns UIPlatformTeacherSummary with assignedBoardSubjects populated for detail views
  const {
    data: selectedTeacher = null,
    isLoading: isLoadingTeacherDetails,
    error: teacherDetailsError,
    refetch: refetchTeacherDetails
  } = useQuery<UIPlatformTeacherSummary | null>({
    queryKey: ['platform-teacher-details', selectedTeacherId],
    queryFn: () => selectedTeacherId ? getPlatformTeacherDetails(selectedTeacherId) : null,
    enabled: !!selectedTeacherId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Get available subjects for assignment (React Query)
  const {
    data: availableSubjects = [],
    isLoading: isLoadingAvailableSubjects,
    error: availableSubjectsError
  } = useQuery<UIBoardSubject[]>({
    queryKey: ['available-subjects-for-assignment'],
    queryFn: getAvailableSubjectsForAssignment,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Get available subjects for specific teacher (React Query) - enabled when teacherId is provided
  const [teacherIdForSubjects, setTeacherIdForSubjects] = useState<string | null>(null);
  const {
    data: teacherAvailableSubjects = [],
    isLoading: isLoadingTeacherAvailableSubjects,
    error: teacherAvailableSubjectsError
  } = useQuery<UIBoardSubjectSummary[]>({
    queryKey: ['teacher-available-subjects', teacherIdForSubjects],
    queryFn: () => teacherIdForSubjects ? getAvailableSubjectsForTeacher(teacherIdForSubjects) : [],
    enabled: !!teacherIdForSubjects,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Get platform teacher statistics (React Query)
  const {
    data: stats = null,
    isLoading: isLoadingStats,
    error: statsError
  } = useQuery<UIPlatformTeacherStats | null>({
    queryKey: ['platform-teacher-stats'],
    queryFn: getPlatformTeacherStats,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Combined loading state
  const isLoading = isLoadingTeachers || isLoadingTeacherDetails || isLoadingStats || isLoadingAvailableSubjects || isLoadingTeacherAvailableSubjects;
  
  // Combined error state (prioritize most specific error)
  const error = teacherDetailsError || teachersError || statsError || availableSubjectsError || teacherAvailableSubjectsError;

  // Create platform teacher mutation
  const createTeacherMutation = useMutation({
    mutationFn: (request: UiProfileCreateRequest) => {
      // Ensure role is platform_teacher
      const createRequest: UiProfileCreateRequest = {
        ...request,
        role: 'platform_teacher',
        school_id: null, // Platform teachers don't have school_id
        grade: null // Platform teachers don't have grade
      };
      return createPlatformTeacher(createRequest);
    },
    onSuccess: (data) => {
      // Success toast will be shown in the UI with password dialog
      queryClient.invalidateQueries({ queryKey: ['platform-teachers'] });
      queryClient.invalidateQueries({ queryKey: ['platform-teacher-stats'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to create platform teacher: ${error.message}`);
    }
  });

  // Update platform teacher mutation
  const updateTeacherMutation = useMutation({
    mutationFn: ({ teacherId, request }: { teacherId: string; request: UiProfileUpdateRequest }) =>
      updatePlatformTeacher(teacherId, request),
    onSuccess: (_, variables) => {
      toast.success('Platform teacher updated successfully');
      queryClient.invalidateQueries({ queryKey: ['platform-teachers'] });
      queryClient.invalidateQueries({ queryKey: ['platform-teacher-details', variables.teacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update platform teacher: ${error.message}`);
    }
  });

  // Delete platform teacher mutation
  const deleteTeacherMutation = useMutation({
    mutationFn: deletePlatformTeacher,
    onSuccess: (_, teacherId) => {
      toast.success('Platform teacher deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['platform-teachers'] });
      queryClient.invalidateQueries({ queryKey: ['platform-teacher-stats'] });
      queryClient.invalidateQueries({ queryKey: ['platform-teacher-details', teacherId] });
      // Clear selected teacher if it was deleted
      if (selectedTeacherId === teacherId) {
        setSelectedTeacherId(null);
      }
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete platform teacher: ${error.message}`);
    }
  });

  // Assign subject to teacher mutation
  const assignSubjectMutation = useMutation({
    mutationFn: ({ teacherId, subjectId }: { teacherId: string; subjectId: string }) => {
      if (!user?.id) {
        throw new Error('User not authenticated');
      }
      return assignSubjectToTeacher(teacherId, subjectId, user.id);
    },
    onSuccess: (_, variables) => {
      toast.success('Subject assigned successfully');
      // Invalidate queries - React Query will automatically refetch in background
      queryClient.invalidateQueries({ queryKey: ['platform-teachers'] });
      queryClient.invalidateQueries({ queryKey: ['platform-teacher-details', variables.teacherId] });
      queryClient.invalidateQueries({ queryKey: ['available-subjects-for-assignment'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-available-subjects', variables.teacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to assign subject: ${error.message}`);
    }
  });

  // Unassign subject from teacher mutation
  const unassignSubjectMutation = useMutation({
    mutationFn: ({ teacherId, subjectId }: { teacherId: string; subjectId: string }) => {
      if (!user?.id) {
        throw new Error('User not authenticated');
      }
      return unassignSubjectFromTeacher(teacherId, subjectId, user.id);
    },
    onSuccess: (_, variables) => {
      toast.success('Subject unassigned successfully');
      // Invalidate queries - React Query will automatically refetch in background
      queryClient.invalidateQueries({ queryKey: ['platform-teachers'] });
      queryClient.invalidateQueries({ queryKey: ['platform-teacher-details', variables.teacherId] });
      queryClient.invalidateQueries({ queryKey: ['available-subjects-for-assignment'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-available-subjects', variables.teacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to unassign subject: ${error.message}`);
    }
  });

  // Bulk assign subjects mutation
  const bulkAssignMutation = useMutation({
    mutationFn: ({ teacherId, subjectIds }: { teacherId: string; subjectIds: string[] }) => {
      if (!user?.id) {
        throw new Error('User not authenticated');
      }
      return bulkAssignSubjects(teacherId, subjectIds, user.id);
    },
    onSuccess: (_, variables) => {
      toast.success(`${variables.subjectIds.length} subjects assigned successfully`);
      // Invalidate queries - React Query will automatically refetch in background
      queryClient.invalidateQueries({ queryKey: ['platform-teachers'] });
      queryClient.invalidateQueries({ queryKey: ['platform-teacher-details', variables.teacherId] });
      queryClient.invalidateQueries({ queryKey: ['available-subjects-for-assignment'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-available-subjects', variables.teacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to bulk assign subjects: ${error.message}`);
    }
  });

  // Bulk unassign subjects mutation
  const bulkUnassignMutation = useMutation({
    mutationFn: ({ teacherId, subjectIds }: { teacherId: string; subjectIds: string[] }) => {
      if (!user?.id) {
        throw new Error('User not authenticated');
      }
      return bulkUnassignSubjects(teacherId, subjectIds, user.id);
    },
    onSuccess: (_, variables) => {
      toast.success(`${variables.subjectIds.length} subjects unassigned successfully`);
      // Invalidate queries - React Query will automatically refetch in background
      queryClient.invalidateQueries({ queryKey: ['platform-teachers'] });
      queryClient.invalidateQueries({ queryKey: ['platform-teacher-details', variables.teacherId] });
      queryClient.invalidateQueries({ queryKey: ['available-subjects-for-assignment'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-available-subjects', variables.teacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to bulk unassign subjects: ${error.message}`);
    }
  });

  return {
    // Data
    platformTeachers,
    selectedTeacher,
    availableSubjects,
    teacherAvailableSubjects,
    stats,
    
    // Loading states
    isLoading,
    isLoadingTeachers,
    isLoadingTeacherDetails,
    isLoadingStats,
    isLoadingAvailableSubjects,
    isLoadingTeacherAvailableSubjects,
    
    // Error states
    error,
    teachersError,
    teacherDetailsError,
    statsError,
    availableSubjectsError,
    teacherAvailableSubjectsError,
    
    // Refetch functions
    refetchPlatformTeachers,
    refetchTeacherDetails,
    
    // Mutations (return mutation objects for flexibility)
    createTeacherMutation,
    updateTeacherMutation,
    deleteTeacherMutation,
    assignSubjectMutation,
    unassignSubjectMutation,
    bulkAssignMutation,
    bulkUnassignMutation,
    
    // Setters
    setSelectedTeacherId,
    setTeacherIdForSubjects
  };
}
