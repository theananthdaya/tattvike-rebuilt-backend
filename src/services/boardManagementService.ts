import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { Boards, BoardGrades, CountryLookup } from '@/lib/types/dataModels';
import { BoardsWithGradesAndSubjects, UIBoardCreateRequest, UIBoardUpdateRequest, UIBoardSummary } from '@/lib/types/uiModels';
import { mapUiBoardCreateRequestToDbBoard, mapUiBoardUpdateRequestToDbBoard } from '@/lib/utils/dataMappers';

/**
 * Service for managing educational boards and their configurations
 * Provides business logic for board CRUD operations and grade management
 */

/**
 * Get all boards with their grades and subjects
 */
export async function getAllBoardsWithGradesAndSubjects(): Promise<BoardsWithGradesAndSubjects[]> {
  try {
    return await boardRepository.getAllBoardsWithGradesAndSubjects();
  } catch (error) {
    console.error('[boardManagementService] Error getting boards with grades and subjects:', error);
    throw error;
  }
}

/**
 * Get a single board with its grades and subjects
 */
export async function getBoardWithGradesAndSubjects(boardId: string): Promise<BoardsWithGradesAndSubjects | null> {
  try {
    return await boardRepository.getBoardWithGradesAndSubjects(boardId);
  } catch (error) {
    console.error('[boardManagementService] Error getting board with grades and subjects:', error);
    throw error;
  }
}

/**
 * Create a new board with specified grades
 */
export async function createBoardWithGrades(request: UIBoardCreateRequest): Promise<Boards> {
  try {
    // Validate request
    if (!request.title.trim()) {
      throw new Error('Board title is required');
    }
    
    if (!request.countryCode.trim()) {
      throw new Error('Country code is required');
    }
    
    if (!request.grades || request.grades.length === 0) {
      throw new Error('At least one grade must be specified');
    }

    // Validate grades (should be 1-12)
    const invalidGrades = request.grades.filter(grade => grade < 1 || grade > 12);
    if (invalidGrades.length > 0) {
      throw new Error(`Invalid grades: ${invalidGrades.join(', ')}. Grades must be between 1 and 12.`);
    }

    // Create the board using data mapper
    const boardData = mapUiBoardCreateRequestToDbBoard(request);
    const board = await boardRepository.createBoard(boardData);

    // Create board grades
    for (const grade of request.grades) {
      await boardRepository.createBoardGrade({
        board_id: board.id,
        grade
      });
    }

    return board;
  } catch (error) {
    console.error('[boardManagementService] Error creating board with grades:', error);
    throw error;
  }
}

/**
 * Update a board and its grades
 */
export async function updateBoardWithGrades(boardId: string, request: UIBoardUpdateRequest): Promise<Boards> {
  try {
    // Validate request
    if (request.title && !request.title.trim()) {
      throw new Error('Board title cannot be empty');
    }

    // Update the board using data mapper
    const boardData = mapUiBoardUpdateRequestToDbBoard(request);
    const board = await boardRepository.updateBoard(boardId, boardData);

    // Update grades if provided
    if (request.grades) {
      // Validate grades (should be 1-12)
      const invalidGrades = request.grades.filter(grade => grade < 1 || grade > 12);
      if (invalidGrades.length > 0) {
        throw new Error(`Invalid grades: ${invalidGrades.join(', ')}. Grades must be between 1 and 12.`);
      }

      // Get existing grades
      const existingGrades = await boardRepository.getBoardGrades(boardId);
      const existingGradeNumbers = new Set(existingGrades.map(g => g.grade));
      const requestedGradeNumbers = new Set(request.grades);
      
      // Find grades to delete (exist in DB but not in request)
      const gradesToDelete = existingGrades.filter(grade => !requestedGradeNumbers.has(grade.grade));
      
      // Find grades to create (exist in request but not in DB)
      const gradesToCreate = request.grades.filter(grade => !existingGradeNumbers.has(grade));
      
      // Delete only removed grades
      for (const grade of gradesToDelete) {
        try {
        await boardRepository.deleteBoardGrade(grade.id);
        } catch (error: any) {
          // Check if it's a foreign key constraint violation
          if (error?.code === '23503' || error?.message?.includes('foreign key')) {
            throw new Error(`Cannot remove grade ${grade.grade} because it has subjects associated with it. Please remove all subjects first.`);
          }
          throw error;
        }
      }
      
      // Create only new grades
      for (const grade of gradesToCreate) {
        await boardRepository.createBoardGrade({
          board_id: boardId,
          grade
        });
      }
    }

    return board;
  } catch (error) {
    console.error('[boardManagementService] Error updating board with grades:', error);
    throw error;
  }
}

/**
 * Delete a board and all its grades
 */
export async function deleteBoardWithGrades(boardId: string): Promise<void> {
  try {
    // Get existing grades
    const existingGrades = await boardRepository.getBoardGrades(boardId);
    
    // Try to delete existing grades first
    // This will fail if grades have associated subjects (foreign key constraint)
    for (const grade of existingGrades) {
      try {
      await boardRepository.deleteBoardGrade(grade.id);
      } catch (error: any) {
        // Check if it's a foreign key constraint violation
        if (error?.code === '23503' || error?.message?.includes('foreign key')) {
          throw new Error('Cannot delete this board because it has subjects associated with its grades. Please remove all subjects first.');
        }
        throw error;
      }
    }
    
    // Delete the board
    // This will fail if board is being used by schools (foreign key constraint)
    await boardRepository.deleteBoard(boardId);
  } catch (error: any) {
    console.error('[boardManagementService] Error deleting board with grades:', error);
    
    // If error message already contains user-friendly message, re-throw as-is
    if (error?.message && (error.message.includes('Cannot delete') || error.message.includes('being used'))) {
      throw error;
    }
    
    // Otherwise, provide a generic error message
    if (error?.code === '23503' || error?.message?.includes('foreign key')) {
      throw new Error('Cannot delete this board because it is being used by schools or has associated subjects. Please remove all associations first.');
    }
    
    throw error;
  }
}

/**
 * Get all countries
 */
export async function getAllCountries(): Promise<CountryLookup[]> {
  try {
    return await boardRepository.getAllCountries();
  } catch (error) {
    console.error('[boardManagementService] Error getting countries:', error);
    throw error;
  }
}

/**
 * Get board summary for UI display
 */
export async function getBoardSummary(boardId: string): Promise<UIBoardSummary | null> {
  try {
    const board = await boardRepository.getBoardWithGradesAndSubjects(boardId);
    if (!board) return null;

    // Calculate counts
    const gradeCount = board.board_grades?.length || 0;
    const subjectCount = board.board_grades?.reduce((total, grade) => 
      total + (grade.board_grade_subjects?.length || 0), 0) || 0;
    
    // TODO: Implement school count when school-board relationship is available
    const schoolCount = 0;

    return {
      id: board.id,
      title: board.title,
      description: board.description,
      country: board.country_code,
      gradeCount,
      subjectCount,
      schoolCount
    };
  } catch (error) {
    console.error('[boardManagementService] Error getting board summary:', error);
    throw error;
  }
}

/**
 * Check if a board can be deleted
 */
export async function canDeleteBoard(boardId: string): Promise<boolean> {
  try {
    const board = await boardRepository.getBoardWithGradesAndSubjects(boardId);
    if (!board) return false;

    // Check if board has schools (when relationship is available)
    // For now, allow deletion
    return true;
  } catch (error) {
    console.error('[boardManagementService] Error checking if board can be deleted:', error);
    return false;
  }
}
