import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getSchoolTeachers,
  getSchoolTeacherDetails,
  getStudents,
  createSchoolTeacher,
  createStudent,
  updateSchoolUser,
  deleteSchoolUser,
  assignSubjectToTeacher,
  unassignSubjectFromTeacher,
  getAvailableSubjectsForAssignment
} from '@/services/schoolUserManagementService';
import { 
  UISchoolTeacherSummary, 
  UiProfile,
  UiProfileCreateRequest,
  UiProfileUpdateRequest
} from '@/lib/types/uiModels';

/**
 * Hook for managing school users (teachers and students)
 * Provides React Query integration for school user CRUD operations
 * Follows the same pattern as useSchoolManagement and usePlatformTeacherManagement
 */
export function useSchoolUserManagement(schoolId: string | undefined) {
  const queryClient = useQueryClient();

  // Get school teachers (React Query)
  const {
    data: teachers = [],
    isLoading: isLoadingTeachers,
    error: teachersError,
    refetch: refetchTeachers
  } = useQuery<UISchoolTeacherSummary[]>({
    queryKey: ['school-teachers', schoolId],
    queryFn: () => schoolId ? getSchoolTeachers(schoolId) : [],
    enabled: !!schoolId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Get students (React Query)
  const {
    data: students = [],
    isLoading: isLoadingStudents,
    error: studentsError,
    refetch: refetchStudents
  } = useQuery<UiProfile[]>({
    queryKey: ['students', schoolId],
    queryFn: () => schoolId ? getStudents(schoolId) : [],
    enabled: !!schoolId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Combined loading state
  const isLoading = isLoadingTeachers || isLoadingStudents;

  // Combined error state
  const error = teachersError || studentsError;

  // Create school teacher mutation
  const createTeacherMutation = useMutation({
    mutationFn: (request: UiProfileCreateRequest) => createSchoolTeacher(schoolId!, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['school-teachers', schoolId] });
      toast.success('Teacher invitation sent successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create teacher: ${error.message}`);
    }
  });

  // Create student mutation
  const createStudentMutation = useMutation({
    mutationFn: (request: UiProfileCreateRequest) => createStudent(schoolId!, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students', schoolId] });
      toast.success('Student invitation sent successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create student: ${error.message}`);
    }
  });

  // Update school user mutation
  const updateUserMutation = useMutation({
    mutationFn: ({ 
      userId, 
      request
    }: { 
      userId: string; 
      request: UiProfileUpdateRequest;
    }) => updateSchoolUser(userId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['school-teachers', schoolId] });
      queryClient.invalidateQueries({ queryKey: ['students', schoolId] });
      queryClient.invalidateQueries({ queryKey: ['school-teacher-details'] });
      toast.success('User updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update user: ${error.message}`);
    }
  });

  // Assign subject to teacher mutation
  const assignSubjectMutation = useMutation({
    mutationFn: ({ teacherId, schoolGradeSubjectId }: { teacherId: string; schoolGradeSubjectId: string }) =>
      assignSubjectToTeacher(teacherId, schoolGradeSubjectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['school-teachers', schoolId] });
      queryClient.invalidateQueries({ queryKey: ['school-teacher-details'] });
      queryClient.invalidateQueries({ queryKey: ['available-school-subjects', schoolId] });
      toast.success('Subject assigned successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to assign subject: ${error.message}`);
    }
  });

  // Unassign subject from teacher mutation
  const unassignSubjectMutation = useMutation({
    mutationFn: ({ teacherId, schoolGradeSubjectId }: { teacherId: string; schoolGradeSubjectId: string }) =>
      unassignSubjectFromTeacher(teacherId, schoolGradeSubjectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['school-teachers', schoolId] });
      queryClient.invalidateQueries({ queryKey: ['school-teacher-details'] });
      queryClient.invalidateQueries({ queryKey: ['available-school-subjects', schoolId] });
      toast.success('Subject unassigned successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to unassign subject: ${error.message}`);
    }
  });

  // Delete school user mutation
  const deleteUserMutation = useMutation({
    mutationFn: deleteSchoolUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['school-teachers', schoolId] });
      queryClient.invalidateQueries({ queryKey: ['students', schoolId] });
      toast.success('User deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete user: ${error.message}`);
    }
  });

  return {
    // Data
    teachers,
    students,
    
    // Loading states
    isLoading,
    isLoadingTeachers,
    isLoadingStudents,
    
    // Error states
    error,
    teachersError,
    studentsError,
    
    // Refetch functions
    refetchTeachers,
    refetchStudents,
    
    // Mutations
    createTeacher: createTeacherMutation.mutateAsync,
    createStudent: createStudentMutation.mutateAsync,
    updateUser: updateUserMutation.mutateAsync,
    deleteUser: deleteUserMutation.mutateAsync,
    assignSubject: assignSubjectMutation.mutateAsync,
    unassignSubject: unassignSubjectMutation.mutateAsync,
    
    // Mutation states
    isCreatingTeacher: createTeacherMutation.isPending,
    isCreatingStudent: createStudentMutation.isPending,
    isUpdatingUser: updateUserMutation.isPending,
    isDeletingUser: deleteUserMutation.isPending,
    isAssigningSubject: assignSubjectMutation.isPending,
    isUnassigningSubject: unassignSubjectMutation.isPending
  };
}

/**
 * Hook for getting a single school teacher with all assigned subjects
 */
export function useSchoolTeacherDetails(teacherId: string | undefined, schoolId: string | undefined) {
  const {
    data: teacher,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['school-teacher-details', teacherId],
    queryFn: () => teacherId ? getSchoolTeacherDetails(teacherId) : null,
    enabled: !!teacherId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Get available subjects for assignment
  const {
    data: availableSubjects = [],
    isLoading: isLoadingAvailableSubjects
  } = useQuery({
    queryKey: ['available-school-subjects', schoolId],
    queryFn: () => schoolId ? getAvailableSubjectsForAssignment(schoolId) : [],
    enabled: !!schoolId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  return {
    teacher,
    availableSubjects,
    isLoading,
    isLoadingAvailableSubjects,
    error,
    refetch
  };
}
