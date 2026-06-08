import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  getAllBoardsWithGradesAndSubjects,
  getBoardWithGradesAndSubjects,
  createBoardWithGrades,
  updateBoardWithGrades,
  deleteBoardWithGrades,
  getAllCountries,
  getBoardSummary,
  canDeleteBoard
} from '@/services/boardManagementService';
import { CountryLookup } from '@/lib/types/dataModels';
import { BoardsWithGradesAndSubjects, UIBoardCreateRequest, UIBoardUpdateRequest } from '@/lib/types/uiModels';

/**
 * Hook for managing educational boards
 * Provides React Query integration for board CRUD operations
 */
export function useBoardManagement() {
  const queryClient = useQueryClient();

  // Get all boards with grades and subjects
  const { 
    data: boards = [], 
    isLoading: isLoadingBoards, 
    error: boardsError,
    refetch: refetchBoards
  } = useQuery({
    queryKey: ['boards-with-grades-and-subjects'],
    queryFn: getAllBoardsWithGradesAndSubjects,
  });

  // Get all countries
  const { 
    data: countries = [], 
    isLoading: isLoadingCountries, 
    error: countriesError
  } = useQuery({
    queryKey: ['countries'],
    queryFn: getAllCountries,
  });

  // Create board mutation
  const createBoardMutation = useMutation({
    mutationFn: createBoardWithGrades,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boards-with-grades-and-subjects'] });
      toast.success('Board created successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to create board:', error);
      toast.error(`Failed to create board: ${error.message}`);
    }
  });

  // Update board mutation
  const updateBoardMutation = useMutation({
    mutationFn: ({ boardId, request }: { boardId: string; request: UIBoardUpdateRequest }) =>
      updateBoardWithGrades(boardId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boards-with-grades-and-subjects'] });
      toast.success('Board updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update board:', error);
      toast.error(`Failed to update board: ${error.message}`);
    }
  });

  // Delete board mutation
  const deleteBoardMutation = useMutation({
    mutationFn: deleteBoardWithGrades,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boards-with-grades-and-subjects'] });
      toast.success('Board deleted successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to delete board:', error);
      toast.error(`Failed to delete board: ${error.message}`);
    }
  });

  // Check if board can be deleted
  const checkCanDeleteBoard = async (boardId: string): Promise<boolean> => {
    try {
      return await canDeleteBoard(boardId);
    } catch (error) {
      console.error('Failed to check if board can be deleted:', error);
      return false;
    }
  };

  // Get board summary
  const getBoardSummaryData = async (boardId: string) => {
    try {
      return await getBoardSummary(boardId);
    } catch (error) {
      console.error('Failed to get board summary:', error);
      return null;
    }
  };

  // Wrapper function for delete board
  const deleteBoard = (boardId: string) => {
    deleteBoardMutation.mutate(boardId);
  };

  return {
    // Data
    boards,
    countries,
    
    // Loading states
    isLoadingBoards,
    isLoadingCountries,
    
    // Error states
    boardsError,
    countriesError,
    
    // Mutations
    createBoardMutation,
    updateBoardMutation,
    deleteBoardMutation,
    
    // Actions
    refetchBoards,
    checkCanDeleteBoard,
    getBoardSummaryData,
    deleteBoard,
    
    // Computed values
    isDeletingBoard: deleteBoardMutation.isPending,
    isCreatingBoard: createBoardMutation.isPending,
    isUpdatingBoard: updateBoardMutation.isPending
  };
}

/**
 * Hook for managing a single board
 */
export function useBoard(boardId: string) {
  const queryClient = useQueryClient();

  // Get board with grades and subjects
  const { 
    data: board, 
    isLoading, 
    error,
    refetch: refetchBoard
  } = useQuery({
    queryKey: ['board-with-grades-and-subjects', boardId],
    queryFn: () => getBoardWithGradesAndSubjects(boardId),
    enabled: !!boardId,
  });

  // Get board summary
  const { 
    data: summary, 
    isLoading: isLoadingSummary,
    error: summaryError
  } = useQuery({
    queryKey: ['board-summary', boardId],
    queryFn: () => getBoardSummary(boardId),
    enabled: !!boardId,
  });

  // Check if board can be deleted
  const { 
    data: deletionCheck, 
    isLoading: isLoadingDeletionCheck,
    error: deletionCheckError
  } = useQuery({
    queryKey: ['board-deletion-check', boardId],
    queryFn: () => canDeleteBoard(boardId),
    enabled: !!boardId,
  });

  return {
    // Data
    board,
    summary,
    deletionCheck,
    
    // Loading states
    isLoading,
    isLoadingSummary,
    isLoadingDeletionCheck,
    
    // Error states
    error,
    summaryError,
    deletionCheckError,
    
    // Utilities
    refetchBoard
  };
}

/**
 * Hook for board creation form
 */
export function useBoardCreation() {
  const { createBoard, isCreatingBoard, createBoardError, countries, isLoadingCountries } = useBoardManagement();

  const handleCreateBoard = (request: UIBoardCreateRequest) => {
    createBoard(request);
  };

  return {
    handleCreateBoard,
    isCreatingBoard,
    createBoardError,
    countries,
    isLoadingCountries
  };
}

/**
 * Hook for board editing form
 */
export function useBoardEditing() {
  const { updateBoard, isUpdatingBoard, updateBoardError } = useBoardManagement();

  const handleUpdateBoard = (boardId: string, request: UIBoardUpdateRequest) => {
    updateBoard({ boardId, request });
  };

  return {
    handleUpdateBoard,
    isUpdatingBoard,
    updateBoardError
  };
}

/**
 * Hook for board deletion
 */
export function useBoardDeletion() {
  const { deleteBoard, isDeletingBoard, deleteBoardError } = useBoardManagement();

  const handleDeleteBoard = (boardId: string) => {
    if (confirm('Are you sure you want to delete this board? This action cannot be undone.')) {
      deleteBoard(boardId);
    }
  };

  return {
    handleDeleteBoard,
    isDeletingBoard,
    deleteBoardError
  };
}
