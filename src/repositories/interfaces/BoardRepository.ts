import { BoardGradeSubjects, Boards, BoardGrades, CountryLookup } from '@/lib/types/dataModels';
import { BoardsWithGradesAndSubjects } from '@/lib/types/uiModels';

export interface BoardRepository {
  // Existing methods
  getBoardGradeSubjectsByIds(ids: string[]): Promise<BoardGradeSubjects[]>;
  getBoardGradeSubjectById(boardGradeSubjectId: string): Promise<BoardGradeSubjects | null>;
  
  // New methods for platform admin
  getAllBoards(): Promise<Boards[]>;
  getBoardById(id: string): Promise<Boards | null>;
  createBoard(boardData: Partial<Boards>): Promise<Boards>;
  updateBoard(id: string, boardData: Partial<Boards>): Promise<Boards>;
  deleteBoard(id: string): Promise<void>;
  
  // Board grades methods
  getBoardGrades(boardId: string): Promise<BoardGrades[]>;
  getBoardGradeById(id: string): Promise<BoardGrades | null>;
  getBoardGradeByBoardAndGrade(boardId: string, grade: number): Promise<BoardGrades | null>;
  createBoardGrade(boardGradeData: Partial<BoardGrades>): Promise<BoardGrades>;
  deleteBoardGrade(id: string): Promise<void>;
  
  // Board grade subjects methods
  createBoardGradeSubject(data: Partial<BoardGradeSubjects>): Promise<BoardGradeSubjects>;
  updateBoardGradeSubject(id: string, data: Partial<BoardGradeSubjects>): Promise<BoardGradeSubjects>;
  deleteBoardGradeSubject(id: string): Promise<void>;
  
  // Relationship methods
  getBoardWithGradesAndSubjects(boardId: string): Promise<BoardsWithGradesAndSubjects | null>;
  getAllBoardsWithGradesAndSubjects(): Promise<BoardsWithGradesAndSubjects[]>;
  
  // Country methods
  getAllCountries(): Promise<CountryLookup[]>;
} 