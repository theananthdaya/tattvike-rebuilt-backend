import { supabase } from '@/lib/supabase';
import { ExamPracticeRepository } from '@/repositories/interfaces/ExamPracticeRepository';
import {
  StudentExamPractice,
  StudentExamPracticeAnswers
} from '@/lib/supabase';

export class ExamPracticeRepositoryImpl implements ExamPracticeRepository {

  async getOrCreateExamPracticeConfig(
    examId: string,
    totalMarks: number
  ): Promise<{ id: string }> {
    // First, try to get existing exam practice config
    const { data: existing, error: fetchError } = await supabase
      .from('school_grade_exam_practice')
      .select('id')
      .eq('school_grade_exam_id', examId)
      .single();

    if (existing && !fetchError) {
      return { id: existing.id };
    }

    // If not found, create a new one with default configuration
    const { data, error } = await supabase
      .from('school_grade_exam_practice')
      .insert([{
        school_grade_exam_id: examId,
        no_of_2mark_questions: 5,
        no_of_5mark_questions: 3,
        no_of_10mark_questions: 2,
        no_of_15mark_questions: 1,
        total_marks: totalMarks,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select('id')
      .single();

    if (error) {
      console.error('Error creating exam practice config:', error);
      throw error;
    }

    return { id: data.id };
  }

  async getExamPracticeAttempts(
    userId: string,
    examPracticeConfigId: string
  ): Promise<StudentExamPractice[]> {
    const { data, error } = await supabase
      .from('student_exam_practice')
      .select('*')
      .eq('user_id', userId)
      .eq('school_grade_exam_practice_id', examPracticeConfigId)
      .order('attempt', { ascending: true });

    if (error) {
      console.error('Error fetching exam practice attempts:', error);
      throw error;
    }

    return data as StudentExamPractice[];
  }

  /**
   * Get exam practice attempts for a user across multiple practice IDs (all practices for one subject exam).
   * When called from service, practiceIds are school_grade_exam_practice.id values for one school_grade_exam.
   */
  async getExamPracticeAttemptsByUserAndPracticeIds(
    userId: string,
    practiceIds: string[]
  ): Promise<StudentExamPractice[]> {
    if (practiceIds.length === 0) {
      return [];
    }
    const { data, error } = await supabase
      .from('student_exam_practice')
      .select('*')
      .eq('user_id', userId)
      .in('school_grade_exam_practice_id', practiceIds)
      .order('attempt', { ascending: true });

    if (error) {
      console.error('Error fetching exam practice attempts by practice ids:', error);
      throw error;
    }

    return (data ?? []) as StudentExamPractice[];
  }

  async recordExamPractice(
    userId: string,
    examPracticeConfigId: string,
    attempt: number,
    questionCount: number,
    totalMarks: number,
    correctAnswers: number,
    marksObtained: number
  ): Promise<StudentExamPractice> {
    const scorePercentage =
      totalMarks > 0 ? Math.round((marksObtained / totalMarks) * 100) : 0;
    const status = scorePercentage >= 60 ? 'pass' : 'fail';

    const { data, error } = await supabase
      .from('student_exam_practice')
      .insert([{
        user_id: userId,
        school_grade_exam_practice_id: examPracticeConfigId,
        attempt,
        no_of_questions: questionCount,
        total_marks: totalMarks,
        results: correctAnswers,
        marks: marksObtained,
        total_time: 60, // Default 60 minutes
        score_percentage: scorePercentage,
        status,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) {
      console.error('Error recording exam practice:', error);
      throw error;
    }

    return data as StudentExamPractice;
  }

  async recordExamPracticeAnswers(
    practiceId: string,
    answers: Array<{
      questionId: string;
      textAnswer?: string;
      optionAnswer?: number;
      isCorrect: "Correct" | "Partial" | "Wrong";
      explanation?: string;
      suggestedTopicId?: string;
      marks: number;
    }>
  ): Promise<StudentExamPracticeAnswers[]> {
    const { data, error } = await supabase
      .from('student_exam_practice_answers')
      .insert(
        answers.map(answer => ({
          student_exam_practice_id: practiceId,
          board_grade_subject_topic_question_id: answer.questionId,
          text_answer: answer.textAnswer || null,
          option_answer: answer.optionAnswer !== undefined ? answer.optionAnswer : null,
          is_correct: answer.isCorrect,
          explanation: answer.explanation || null,
          suggested_topic_id: answer.suggestedTopicId || null,
          marks: answer.marks,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }))
      )
      .select();

    if (error) {
      console.error('Error recording exam practice answers:', error);
      throw error;
    }

    return data as StudentExamPracticeAnswers[];
  }

  async getExamPracticeAnswers(
    practiceId: string
  ): Promise<StudentExamPracticeAnswers[]> {
    const { data, error } = await supabase
      .from('student_exam_practice_answers')
      .select('*')
      .eq('student_exam_practice_id', practiceId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching exam practice answers:', error);
      throw error;
    }

    return data as StudentExamPracticeAnswers[];
  }

  async getExamPracticeAttemptById(
    practiceId: string
  ): Promise<StudentExamPractice | undefined> {
    const { data, error } = await supabase
      .from('student_exam_practice')
      .select('*')
      .eq('id', practiceId)
      .single();

    if (error) {
      console.error('Error fetching exam practice attempt:', error);
      return undefined;
    }

    return data as StudentExamPractice;
  }
}

export const examPracticeRepository = new ExamPracticeRepositoryImpl(); 