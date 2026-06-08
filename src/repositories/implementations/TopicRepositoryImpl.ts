import { supabase } from '@/lib/supabase';
import { TopicRepository } from '../interfaces/TopicRepository';
import { BoardGradeSubjectLessonTopics, StudentTopicProgress, StudentTopicPractice, StudentTopicPracticeAnswers, PracticeConfiguration } from '@/lib/types/dataModels';

export class TopicRepositoryImpl implements TopicRepository {
  
  async getTopics(lessonId: string): Promise<BoardGradeSubjectLessonTopics[]> {
    const { data, error } = await supabase
      .from('board_grade_subject_lesson_topics')
      .select('*')
      .eq('board_grade_subject_lesson_id', lessonId)
      .neq('status', 'deleted')
      .order('order_number', { ascending: true });

    if (error) throw error;
    return data as BoardGradeSubjectLessonTopics[];
  }

  async getTopicById(topicId: string): Promise<BoardGradeSubjectLessonTopics | null> {
    const { data, error } = await supabase
      .from('board_grade_subject_lesson_topics')
      .select(`
        *,
        board_grade_subject_lesson:board_grade_subject_lessons!inner(
          order_number,
          title,
          board_grade_subject_id
        )
      `)
      .eq('id', topicId)
      .neq('status', 'deleted')
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as BoardGradeSubjectLessonTopics;
  }

  async getTopicProgress(userId: string, topicId: string): Promise<StudentTopicProgress | null> {
    const { data, error } = await supabase
      .from('student_topic_progress')
      .select('*')
      .eq('user_id', userId)
      .eq('board_grade_subject_lesson_topic_id', topicId)
      .single();
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as StudentTopicProgress;
  }

  async updateTopicProgress(userId: string, topicId: string, status: string, practiceAttempts?: number): Promise<StudentTopicProgress> {
    const { data, error } = await supabase
      .from('student_topic_progress')
      .upsert(
        [{
          user_id: userId,
          board_grade_subject_lesson_topic_id: topicId,
          status,
          practice_attempts: practiceAttempts,
          updated_at: new Date().toISOString(),
        }],
        { onConflict: 'user_id,board_grade_subject_lesson_topic_id' }
      )
      .select()
      .single();
    if (error) throw error;
    return data as StudentTopicProgress;
  }

  /**
   * Get all topics for a board subject (across all lessons)
   */
  async getTopicsByBoardSubjectId(boardSubjectId: string): Promise<BoardGradeSubjectLessonTopics[]> {
    try {
      // First get all lessons for this board subject
      const { data: lessons, error: lessonsError } = await supabase
        .from('board_grade_subject_lessons')
        .select('id')
        .eq('board_grade_subject_id', boardSubjectId);

      if (lessonsError) {
        console.error('[TopicRepository] Error retrieving lessons for board subject:', lessonsError);
        return [];
      }

      if (!lessons || lessons.length === 0) {
        return [];
      }

      const lessonIds = lessons.map(lesson => lesson.id);

      // Then get all topics for these lessons
      const { data: topics, error: topicsError } = await supabase
        .from('board_grade_subject_lesson_topics')
        .select('*')
        .in('board_grade_subject_lesson_id', lessonIds)
        .neq('status', 'deleted')
        .order('order_number', { ascending: true });

      if (topicsError) {
        console.error('[TopicRepository] Error retrieving topics for board subject:', topicsError);
        return [];
      }

      return topics as BoardGradeSubjectLessonTopics[];
    } catch (error) {
      console.error('[TopicRepository] Error retrieving topics by board subject ID:', error);
      return [];
    }
  }

  /**
   * Records a topic practice attempt in the database
   * @param userId - The ID of the user taking the practice test
   * @param topicId - The ID of the topic being practiced
   * @param attempt - The attempt number for this practice test
   * @param questionCount - Total number of questions in the test
   * @param totalMarks - Total possible marks for the test
   * @param correctAnswers - Number of correct answers
   * @param marksObtained - Total marks obtained
   * @returns The recorded practice attempt
   */
  async recordTopicPractice(
    userId: string,
    topicId: string,
    attempt: number,
    questionCount: number,
    totalMarks: number,
    correctAnswers: number,
    marksObtained: number
  ): Promise<StudentTopicPractice> {
    const scorePercentage =
      totalMarks > 0 ? Math.round((marksObtained / totalMarks) * 100) : 0;
    const status = scorePercentage >= 60 ? 'pass' : 'fail';

    const { data, error } = await supabase
      .from('student_topic_practice')
      .insert([{
        user_id: userId,
        board_grade_subject_lesson_topic_id: topicId,
        attempt,
        no_of_questions: questionCount,
        total_marks: totalMarks,
        results: correctAnswers,
        marks: marksObtained,
        score_percentage: scorePercentage,
        status,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) {
      console.error('Error recording topic practice:', error);
      throw error;
    }
    return data as StudentTopicPractice;
  }

  /**
   * Records the answers for a topic practice attempt
   * @param practiceId - The ID of the practice attempt
   * @param answers - Array of answers with their details
   * @returns The recorded practice answers
   */
  async recordTopicPracticeAnswers(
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
  ): Promise<StudentTopicPracticeAnswers[]> {
    const { data, error } = await supabase
      .from('student_topic_practice_answers')
      .insert(
        answers.map(answer => ({
          student_topic_practice_id: practiceId,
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
      console.error('Error recording topic practice answers:', error);
      throw error;
    }
    return data as StudentTopicPracticeAnswers[];
  }

  /**
   * Create a new topic
   */
  async createTopic(data: Partial<BoardGradeSubjectLessonTopics>): Promise<BoardGradeSubjectLessonTopics> {
    try {
      const { data: topic, error } = await supabase
        .from('board_grade_subject_lesson_topics')
        .insert({
          ...data,
          status: data.status || 'active',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('[TopicRepository] Error creating topic:', error);
        throw error;
      }

      return topic as BoardGradeSubjectLessonTopics;
    } catch (error) {
      console.error('[TopicRepository] Error creating topic:', error);
      throw error;
    }
  }

  /**
   * Update a topic
   */
  async updateTopic(id: string, data: Partial<BoardGradeSubjectLessonTopics>): Promise<BoardGradeSubjectLessonTopics> {
    try {
      const { data: topic, error } = await supabase
        .from('board_grade_subject_lesson_topics')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[TopicRepository] Error updating topic:', error);
        throw error;
      }

      return topic as BoardGradeSubjectLessonTopics;
    } catch (error) {
      console.error('[TopicRepository] Error updating topic:', error);
      throw error;
    }
  }

  /**
   * Soft delete a topic (set status='deleted')
   */
  async deleteTopic(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('board_grade_subject_lesson_topics')
        .update({
          status: 'deleted',
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) {
        console.error('[TopicRepository] Error deleting topic:', error);
        throw error;
      }
    } catch (error) {
      console.error('[TopicRepository] Error deleting topic:', error);
      throw error;
    }
  }

  /**
   * Get practice configuration for a topic
   * Checks both direct topic assignments and lesson-level assignments
   */
  async getTopicPracticeConfiguration(topicId: string): Promise<PracticeConfiguration | null> {
    try {
      // Fetch practice configuration via: Topic → Lesson → Subject → practice_configuration
      // Step 1: Get topic to find lesson_id
      const topic = await this.getTopicById(topicId);
      if (!topic || !topic.board_grade_subject_lesson_id) {
        return null;
      }

      // Step 2: Get lesson to find subject_id
      const { data: lesson, error: lessonError } = await supabase
        .from('board_grade_subject_lessons')
        .select('board_grade_subject_id')
        .eq('id', topic.board_grade_subject_lesson_id)
        .single();

      if (lessonError || !lesson || !lesson.board_grade_subject_id) {
        console.error('[TopicRepository] Error fetching lesson:', lessonError);
        return null;
      }

      // Step 3: Get subject to find practice_configuration_id
      const { data: subject, error: subjectError } = await supabase
        .from('board_grade_subjects')
        .select('practice_configuration_id')
        .eq('id', lesson.board_grade_subject_id)
        .single();

      if (subjectError || !subject || !subject.practice_configuration_id) {
        console.error('[TopicRepository] Error fetching subject:', subjectError);
        return null;
      }

      // Step 4: Fetch the practice configuration (must be type='Daily')
      const { data: config, error: configError } = await supabase
        .from('practice_configuration')
        .select('*')
        .eq('id', subject.practice_configuration_id)
        .eq('type', 'Daily')
        .single();

      if (configError) {
        if (configError.code === 'PGRST116') return null;
        console.error('[TopicRepository] Error fetching practice configuration:', configError);
        return null;
      }

      return config as PracticeConfiguration;
    } catch (error) {
      console.error('[TopicRepository] Error getting topic practice configuration:', error);
      return null;
    }
  }

}

// Singleton export
export const topicRepository = new TopicRepositoryImpl();