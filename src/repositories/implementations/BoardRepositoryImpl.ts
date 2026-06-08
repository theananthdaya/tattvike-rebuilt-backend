import { supabase } from '@/lib/supabase';
import { BoardRepository } from '../interfaces/BoardRepository';
import { BoardGradeSubjects, Boards, BoardGrades, CountryLookup } from '@/lib/types/dataModels';
import { BoardsWithGradesAndSubjects } from '@/lib/types/uiModels';

export class BoardRepositoryImpl implements BoardRepository {
  // Existing methods
  async getBoardGradeSubjectsByIds(ids: string[]): Promise<BoardGradeSubjects[]> {
    if (!ids.length) return [];
    const { data, error } = await supabase
      .from('board_grade_subjects')
      .select('*')
      .in('id', ids);
    if (error) throw error;
    return data as BoardGradeSubjects[];
  }

  async getBoardGradeSubjectById(boardGradeSubjectId: string): Promise<BoardGradeSubjects | null> {
    const { data, error } = await supabase
      .from('board_grade_subjects')
      .select('*')
      .eq('id', boardGradeSubjectId)
      .single();
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as BoardGradeSubjects;
  }

  // New methods for platform admin
  async getAllBoards(): Promise<Boards[]> {
    try {
      const { data, error } = await supabase
        .from('boards')
        .select('*')
        .order('title', { ascending: true });

      if (error) {
        console.error('[BoardRepository] Error retrieving boards:', error);
        return [];
      }

      return data as Boards[];
    } catch (error) {
      console.error('[BoardRepository] Error retrieving boards:', error);
      return [];
    }
  }

  async getBoardById(id: string): Promise<Boards | null> {
    try {
      const { data, error } = await supabase
        .from('boards')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[BoardRepository] Error retrieving board:', error);
        return null;
      }

      return data as Boards;
    } catch (error) {
      console.error('[BoardRepository] Error retrieving board:', error);
      return null;
    }
  }

  async createBoard(boardData: Partial<Boards>): Promise<Boards> {
    try {
      const { data, error } = await supabase
        .from('boards')
        .insert([{
          ...boardData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('[BoardRepository] Error creating board:', error);
        throw error;
      }

      return data as Boards;
    } catch (error) {
      console.error('[BoardRepository] Error creating board:', error);
      throw error;
    }
  }

  async updateBoard(id: string, boardData: Partial<Boards>): Promise<Boards> {
    try {
      const { data, error } = await supabase
        .from('boards')
        .update({
          ...boardData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[BoardRepository] Error updating board:', error);
        throw error;
      }

      return data as Boards;
    } catch (error) {
      console.error('[BoardRepository] Error updating board:', error);
      throw error;
    }
  }

  async deleteBoard(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('boards')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('[BoardRepository] Error deleting board:', error);
        
        // Check if it's a foreign key constraint violation (board is being used)
        if (error.code === '23503') {
          throw new Error('Cannot delete this board because it is being used by schools or has associated subjects. Please remove all associations first.');
        }
        
        throw error;
      }
    } catch (error) {
      console.error('[BoardRepository] Error deleting board:', error);
      throw error;
    }
  }

  // Board grades methods
  async getBoardGrades(boardId: string): Promise<BoardGrades[]> {
    try {
      const { data, error } = await supabase
        .from('board_grades')
        .select('*')
        .eq('board_id', boardId)
        .order('grade', { ascending: true });

      if (error) {
        console.error('[BoardRepository] Error retrieving board grades:', error);
        return [];
      }

      return data as BoardGrades[];
    } catch (error) {
      console.error('[BoardRepository] Error retrieving board grades:', error);
      return [];
    }
  }

  async getBoardGradeById(id: string): Promise<BoardGrades | null> {
    try {
      const { data, error } = await supabase
        .from('board_grades')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[BoardRepository] Error retrieving board grade:', error);
        return null;
      }

      return data as BoardGrades;
    } catch (error) {
      console.error('[BoardRepository] Error retrieving board grade:', error);
      return null;
    }
  }

  async getBoardGradeByBoardAndGrade(boardId: string, grade: number): Promise<BoardGrades | null> {
    try {
      const { data, error } = await supabase
        .from('board_grades')
        .select('*')
        .eq('board_id', boardId)
        .eq('grade', grade)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[BoardRepository] Error retrieving board grade by board and grade:', error);
        return null;
      }

      return data as BoardGrades;
    } catch (error) {
      console.error('[BoardRepository] Error retrieving board grade by board and grade:', error);
      return null;
    }
  }

  async createBoardGrade(boardGradeData: Partial<BoardGrades>): Promise<BoardGrades> {
    try {
      const { data, error } = await supabase
        .from('board_grades')
        .insert([{
          ...boardGradeData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('[BoardRepository] Error creating board grade:', error);
        throw error;
      }

      return data as BoardGrades;
    } catch (error) {
      console.error('[BoardRepository] Error creating board grade:', error);
      throw error;
    }
  }

  async deleteBoardGrade(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('board_grades')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('[BoardRepository] Error deleting board grade:', error);
        
        // Check if it's a foreign key constraint violation (grade is being used)
        if (error.code === '23503') {
          throw new Error('Cannot delete this grade because it has subjects associated with it. Please remove all subjects first.');
        }
        
        throw error;
      }
    } catch (error) {
      console.error('[BoardRepository] Error deleting board grade:', error);
      throw error;
    }
  }

  // Board grade subjects methods
  async createBoardGradeSubject(data: Partial<BoardGradeSubjects>): Promise<BoardGradeSubjects> {
    try {
      const { data: result, error } = await supabase
        .from('board_grade_subjects')
        .insert([{
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('[BoardRepository] Error creating board grade subject:', error);
        throw error;
      }

      return result as BoardGradeSubjects;
    } catch (error) {
      console.error('[BoardRepository] Error creating board grade subject:', error);
      throw error;
    }
  }

  async updateBoardGradeSubject(id: string, data: Partial<BoardGradeSubjects>): Promise<BoardGradeSubjects> {
    try {
      const { data: result, error } = await supabase
        .from('board_grade_subjects')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[BoardRepository] Error updating board grade subject:', error);
        throw error;
      }

      return result as BoardGradeSubjects;
    } catch (error) {
      console.error('[BoardRepository] Error updating board grade subject:', error);
      throw error;
    }
  }

  async deleteBoardGradeSubject(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('board_grade_subjects')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('[BoardRepository] Error deleting board grade subject:', error);
        throw error;
      }
    } catch (error) {
      console.error('[BoardRepository] Error deleting board grade subject:', error);
      throw error;
    }
  }

  async getBoardWithGradesAndSubjects(boardId: string): Promise<BoardsWithGradesAndSubjects | null> {
    try {
      // Get board with country
      const { data: board, error: boardError } = await supabase
        .from('boards')
        .select(`
          *,
          country:country_lookup(*)
        `)
        .eq('id', boardId)
        .single();

      if (boardError) {
        if (boardError.code === 'PGRST116') return null;
        console.error('[BoardRepository] Error retrieving board:', boardError);
        return null;
      }

      // Get board grades
      const { data: grades, error: gradesError } = await supabase
        .from('board_grades')
        .select('*')
        .eq('board_id', boardId)
        .order('grade', { ascending: true });

      if (gradesError) {
        console.error('[BoardRepository] Error retrieving board grades:', gradesError);
        return null;
      }

      return {
        ...board,
        board_grades: grades || [],
        country: board.country
      } as BoardsWithGradesAndSubjects;
    } catch (error) {
      console.error('[BoardRepository] Error retrieving board with grades and subjects:', error);
      return null;
    }
  }

  async getAllBoardsWithGradesAndSubjects(): Promise<BoardsWithGradesAndSubjects[]> {
    try {
      const { data: boards, error: boardsError } = await supabase
        .from('boards')
        .select(`
          *,
          country:country_lookup(*)
        `)
        .order('title', { ascending: true });

      if (boardsError) {
        console.error('[BoardRepository] Error retrieving boards:', boardsError);
        return [];
      }

      // Get grades and subjects for each board
      const boardsWithGradesAndSubjects = await Promise.all(
        boards.map(async (board) => {
          const { data: grades, error: gradesError } = await supabase
            .from('board_grades')
            .select('*')
            .eq('board_id', board.id)
            .order('grade', { ascending: true });

          if (gradesError) {
            console.error('[BoardRepository] Error retrieving grades for board:', board.id, gradesError);
            return { ...board, board_grades: [], country: board.country };
          }

          // Get subjects for each grade
          const gradesWithSubjects = await Promise.all(
            (grades || []).map(async (grade) => {
              const { data: subjects, error: subjectsError } = await supabase
                .from('board_grade_subjects')
                .select('*')
                .eq('board_grade_id', grade.id)
                .order('title', { ascending: true });

              if (subjectsError) {
                console.error('[BoardRepository] Error retrieving subjects for grade:', grade.id, subjectsError);
                return { ...grade, board_grade_subjects: [] };
              }

              return {
                ...grade,
                board_grade_subjects: subjects || []
              };
            })
          );

          return {
            ...board,
            board_grades: gradesWithSubjects,
            country: board.country
          };
        })
      );

      return boardsWithGradesAndSubjects as BoardsWithGradesAndSubjects[];
    } catch (error) {
      console.error('[BoardRepository] Error retrieving boards with grades and subjects:', error);
      return [];
    }
  }

  async getAllCountries(): Promise<CountryLookup[]> {
    try {
      const { data, error } = await supabase
        .from('country_lookup')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.error('[BoardRepository] Error retrieving countries:', error);
        return [];
      }

      return data as CountryLookup[];
    } catch (error) {
      console.error('[BoardRepository] Error retrieving countries:', error);
      return [];
    }
  }
}

export const boardRepository = new BoardRepositoryImpl(); 