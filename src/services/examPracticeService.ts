import { examPracticeRepository } from '@/repositories/implementations/ExamPracticeRepositoryImpl';
import { examRepository } from '@/repositories/implementations/ExamRepositoryImpl';
import { topicRepository } from '@/repositories/implementations/TopicRepositoryImpl';
import { questionRepository } from '@/repositories/implementations/QuestionRepositoryImpl';
import { supabase } from '@/lib/supabase';
import { practiceConfigurationRepository } from '@/repositories/implementations/PracticeConfigurationRepositoryImpl';
import { 
  StudentExamPractice,
  StudentExamPracticeAnswers,
  BoardGradeSubjectTopicQuestions
} from '@/lib/supabase';
import type { PracticeConfiguration } from '@/lib/types/dataModels';
import { 
  UiExamPracticeAttempt,
  UiExamPracticeQuestion,
  UiExamPracticeAnswer,
  UiExamPracticeResult
} from '@/lib/types/uiModels';

/**
 * Service for managing exam practice functionality
 * Handles exam practice attempts, question generation, and result processing
 */

/**
 * Get exam practice attempts for a specific exam (school_grade_exam_id) and user.
 * Resolves exam -> practices and fetches attempts across all practices for that exam.
 */
export async function getExamPracticeAttempts(
  userId: string,
  examId: string
): Promise<UiExamPracticeAttempt[]> {
  try {
    const practices = await examRepository.getSchoolGradeExamPracticesByExamId(examId);
    const practiceIds = practices.map((p) => p.id).filter(Boolean) as string[];
    if (practiceIds.length === 0) {
      return [];
    }
    const attempts = await examPracticeRepository.getExamPracticeAttemptsByUserAndPracticeIds(
      userId,
      practiceIds
    );

    return attempts.map((attempt) => {
      const scorePercentage =
        attempt.score_percentage != null
          ? attempt.score_percentage
          : attempt.total_marks > 0
            ? Math.round((attempt.marks / attempt.total_marks) * 100)
            : 0;
      const isPassed =
        attempt.status != null
          ? attempt.status === 'pass'
          : attempt.total_marks > 0 && (attempt.marks / attempt.total_marks) >= 0.6;
      return {
        id: attempt.id,
        attempt: attempt.attempt,
        questionCount: attempt.no_of_questions,
        totalMarks: attempt.total_marks,
        correctAnswers: attempt.results,
        marksObtained: attempt.marks,
        scorePercentage,
        completedAt: attempt.created_at || new Date().toISOString(),
        isPassed,
      };
    });
  } catch (error) {
    console.error('[getExamPracticeAttempts] Error:', error);
    throw error;
  }
}

/**
 * Get the practice configuration for an exam (from its first practice slot).
 * Used for total questions, total marks, and time limit display and for question generation.
 * @returns { config, noSlots } - config is null if no practices, or no practice_configuration_id, or config not found/not Exam type; noSlots true when exam has no practice slots.
 */
export async function getExamPracticeConfiguration(examId: string): Promise<{
  config: PracticeConfiguration | null;
  noSlots: boolean;
}> {
  try {
    const practices = await examRepository.getSchoolGradeExamPracticesByExamId(examId);
    if (practices.length === 0) {
      return { config: null, noSlots: true };
    }
    const firstPractice = practices[0];
    const configId = firstPractice?.practice_configuration_id;
    if (!configId) {
      return { config: null, noSlots: false };
    }
    const config = await practiceConfigurationRepository.getPracticeConfigurationById(configId);
    if (!config || config.type !== 'Exam') {
      return { config: null, noSlots: false };
    }
    return { config, noSlots: false };
  } catch (error) {
    console.error('[getExamPracticeConfiguration] Error:', error);
    return { config: null, noSlots: true };
  }
}

/**
 * Build question distribution map from practice configuration (no_of_*mark_questions).
 * Skips categories with 0 count.
 */
function getQuestionDistributionFromConfig(config: PracticeConfiguration): { [markCategory: number]: number } {
  const dist: { [markCategory: number]: number } = {};
  if (config.no_of_1mark_questions > 0) dist[1] = config.no_of_1mark_questions;
  if (config.no_of_2mark_questions > 0) dist[2] = config.no_of_2mark_questions;
  if (config.no_of_5mark_questions > 0) dist[5] = config.no_of_5mark_questions;
  if (config.no_of_10mark_questions > 0) dist[10] = config.no_of_10mark_questions;
  if (config.no_of_15mark_questions > 0) dist[15] = config.no_of_15mark_questions;
  return dist;
}

/**
 * Get exam practice questions for a specific exam
 * Consolidates questions from all topics mapped to the exam
 */
export async function getExamPracticeQuestions(
  examId: string
): Promise<UiExamPracticeQuestion[]> {
  try {
    // 1. Get exam topics for this exam using existing repository method
    const examTopics = await examRepository.getExamTopics(examId);
    
    if (!examTopics || examTopics.length === 0) {
      return [];
    }

    // 2. Get topic IDs from exam topics
    const topicIds = examTopics.map(topic => topic.board_grade_subject_lesson_topic_id).filter(Boolean);

    // 3. Get questions for each topic using question repository
    const allQuestions: BoardGradeSubjectTopicQuestions[] = [];
    for (const topicId of topicIds) {
      if (topicId) {
        const topicQuestions = await questionRepository.getQuestionsByTopicId(topicId);
        allQuestions.push(...topicQuestions);
      }
    }
    
    // 4. Get topic details for each question and transform to UI models
    const questionsWithTopics = await Promise.all(
      allQuestions.map(async (question) => {
        const topic = await topicRepository.getTopicById(question.board_grade_subject_lesson_topic_id || '');
        return {
          id: question.id,
          text: question.text,
          image: question.image || undefined,
          type: question.type as 'mcq' | 'text',
          options: question.options || undefined,
          correctOption: question.correct_option || undefined,
          correctAnswer: question.correct_answer || undefined,
          explanation: question.explanation || undefined,
          markCategory: question.mark_category,
          topicId: question.board_grade_subject_lesson_topic_id || '',
          topicName: topic?.title || 'Unknown Topic',
          baseQuestionId: question.base_question_id || undefined
        };
      })
    );
    
    return questionsWithTopics;
  } catch (error) {
    console.error('[getExamPracticeQuestions] Error:', error);
    throw error;
  }
}

/**
 * Generate a balanced set of questions for exam practice.
 * Uses practice configuration for question distribution when provided; otherwise falls back to default distribution.
 */
export async function generateExamPracticeQuestions(
  examId: string,
  config?: PracticeConfiguration | null
): Promise<UiExamPracticeQuestion[]> {
  try {
    const questionDistribution =
      config && Object.keys(getQuestionDistributionFromConfig(config)).length > 0
        ? getQuestionDistributionFromConfig(config)
        : { 2: 5, 5: 3, 10: 2, 15: 1 };

    const allQuestions = await getExamPracticeQuestions(examId);
    
    // Group questions by mark category
    const questionsByCategory: { [key: number]: UiExamPracticeQuestion[] } = {};
    allQuestions.forEach(question => {
      if (!questionsByCategory[question.markCategory]) {
        questionsByCategory[question.markCategory] = [];
      }
      questionsByCategory[question.markCategory].push(question);
    });
    
    // Select questions based on distribution, avoiding multiple variations
    const selectedQuestions: UiExamPracticeQuestion[] = [];
    const selectedBaseQuestionIds = new Set<string>();
    
    Object.entries(questionDistribution).forEach(([category, count]) => {
      const categoryQuestions = questionsByCategory[parseInt(category)] || [];
      
      // Filter out questions whose base question is already selected
      const availableQuestions = categoryQuestions.filter(q => {
        // If question has a base_question_id, check if base is already selected
        // If question is a base (no base_question_id), check if it's already selected
        const baseId = q.baseQuestionId || q.id;
        return !selectedBaseQuestionIds.has(baseId);
      });
      
      // Shuffle and select questions
      const shuffled = [...availableQuestions].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, Math.min(count, shuffled.length));
      
      // Track selected base questions
      selected.forEach(q => {
        const baseId = q.baseQuestionId || q.id;
        selectedBaseQuestionIds.add(baseId);
      });
      
      selectedQuestions.push(...selected);
    });
    
    // Shuffle final selection to randomize order
    return selectedQuestions.sort(() => 0.5 - Math.random());
  } catch (error) {
    console.error('[generateExamPracticeQuestions] Error:', error);
    throw error;
  }
}

/**
 * Calculate total marks for a set of questions
 */
export function calculateTotalMarks(questions: UiExamPracticeQuestion[]): number {
  return questions.reduce((total, question) => total + question.markCategory, 0);
}

/**
 * Grade an exam practice attempt
 */
export function gradeExamPractice(
  questions: UiExamPracticeQuestion[],
  answers: Record<string, UiExamPracticeAnswer>,
  evaluations?: Record<string, any>
): {
  correctAnswers: number;
  marksObtained: number;
  gradedAnswers: UiExamPracticeAnswer[];
} {
  let correctAnswers = 0;
  let marksObtained = 0;
  const gradedAnswers: UiExamPracticeAnswer[] = [];
  
  questions.forEach(question => {
    const answer = answers[question.id];
    const evaluation = evaluations?.[question.id];
    let isCorrect: "Correct" | "Partial" | "Wrong" = "Wrong";
    let marks = 0;
    let explanation = question.explanation || "No explanation available";
    
    if (question.type === 'mcq' && answer?.optionAnswer !== undefined) {
      const isAnswerCorrect = answer.optionAnswer === question.correctOption;
      isCorrect = isAnswerCorrect ? "Correct" : "Wrong";
      marks = isAnswerCorrect ? question.markCategory : 0;
      
      if (isAnswerCorrect) {
        correctAnswers++;
        marksObtained += question.markCategory;
      }
    } else if (question.type === 'text' && answer?.textAnswer) {
      // Use AI evaluation if available
      if (evaluation) {
        isCorrect = evaluation.is_correct ? "Correct" : (evaluation.is_partially_correct ? "Partial" : "Wrong");
        marks = evaluation.marks_awarded;
        explanation = evaluation.feedback; // Use AI feedback
        
        if (evaluation.is_correct) {
          correctAnswers++;
        } else if (evaluation.is_partially_correct) {
          correctAnswers += 0.5;
        }
        marksObtained += marks;
      } else {
        // Fallback to simple grading if AI evaluation not available
        const answerLength = answer.textAnswer.length;
        const hasKeywords = question.correctAnswer && 
          answer.textAnswer.toLowerCase().includes(question.correctAnswer.toLowerCase());
        
        if (answerLength > 50 && hasKeywords) {
          isCorrect = "Correct";
          marks = question.markCategory;
          correctAnswers++;
          marksObtained += question.markCategory;
        } else if (answerLength > 20) {
          isCorrect = "Partial";
          marks = Math.floor(question.markCategory / 2);
          correctAnswers += 0.5;
          marksObtained += marks;
        } else {
          isCorrect = "Wrong";
          marks = 0;
        }
      }
    } else {
      // Unanswered questions
      isCorrect = "Wrong";
      marks = 0;
    }
    
    gradedAnswers.push({
      questionId: question.id,
      textAnswer: answer?.textAnswer,
      optionAnswer: answer?.optionAnswer,
      isCorrect,
      explanation,
      marks
    });
  });
  
  return {
    correctAnswers,
    marksObtained,
    gradedAnswers
  };
}

/**
 * Record an exam practice attempt.
 * One practice row per exam: all attempts are recorded against that same school_grade_exam_practice_id.
 */
export async function recordExamPractice(
  userId: string,
  examId: string,
  attempt: number,
  questionCount: number,
  totalMarks: number,
  correctAnswers: number,
  marksObtained: number
): Promise<StudentExamPractice> {
  try {
    const practices = await examRepository.getSchoolGradeExamPracticesByExamId(examId);
    const practiceId = practices[0]?.id;
    if (!practiceId) {
      throw new Error(
        `No practice configured for this exam. Please ask your teacher to assign a practice configuration.`
      );
    }
    return await examPracticeRepository.recordExamPractice(
      userId,
      practiceId,
      attempt,
      questionCount,
      totalMarks,
      correctAnswers,
      marksObtained
    );
  } catch (error) {
    console.error('[recordExamPractice] Error:', error);
    throw error;
  }
}

/**
 * Record answers for an exam practice attempt
 */
export async function recordExamPracticeAnswers(
  practiceId: string,
  answers: UiExamPracticeAnswer[]
): Promise<StudentExamPracticeAnswers[]> {
  try {
    return await examPracticeRepository.recordExamPracticeAnswers(practiceId, answers);
  } catch (error) {
    console.error('[recordExamPracticeAnswers] Error:', error);
    throw error;
  }
}

/**
 * Get exam practice result with detailed analysis
 */
export async function getExamPracticeResult(
  practiceId: string
): Promise<UiExamPracticeResult | null> {
  try {
    const answers = await examPracticeRepository.getExamPracticeAnswers(practiceId);
    
    if (answers.length === 0) {
      return null;
    }
    
    // Get the practice attempt details
    const attempt = await examPracticeRepository.getExamPracticeAttemptById(practiceId);
    if (!attempt) {
      return null;
    }

    // Resolve practice -> exam so we load questions by school_grade_exam_id
    const practice = await examRepository.getSchoolGradeExamPracticeById(
      attempt.school_grade_exam_practice_id || ''
    );
    if (!practice?.school_grade_exam_id) {
      return null;
    }
    const questions = await getExamPracticeQuestions(practice.school_grade_exam_id);
    
    // Convert answers to UI format
    const uiAnswers: UiExamPracticeAnswer[] = answers.map(answer => ({
      questionId: answer.board_grade_subject_topic_question_id || '',
      textAnswer: answer.text_answer || undefined,
      optionAnswer: answer.option_answer || undefined,
      isCorrect: answer.is_correct,
      explanation: answer.explanation || undefined,
      suggestedTopicId: answer.suggested_topic_id || undefined,
      marks: answer.marks
    }));
    
    // Calculate topic performance
    const topicPerformance: Record<string, {
      topicName: string;
      totalMarks: number;
      obtainedMarks: number;
      percentage: number;
    }> = {};
    
    questions.forEach(question => {
      const answer = uiAnswers.find(a => a.questionId === question.id);
      if (!topicPerformance[question.topicId]) {
        topicPerformance[question.topicId] = {
          topicName: question.topicName,
          totalMarks: 0,
          obtainedMarks: 0,
          percentage: 0
        };
      }
      
      topicPerformance[question.topicId].totalMarks += question.markCategory;
      topicPerformance[question.topicId].obtainedMarks += answer?.marks || 0;
    });
    
    // Calculate percentages
    Object.values(topicPerformance).forEach(topic => {
      topic.percentage = Math.round((topic.obtainedMarks / topic.totalMarks) * 100);
    });
    
    // Identify weak and strong topics
    const weakTopics = Object.entries(topicPerformance)
      .filter(([_, data]) => data.percentage < 60)
      .map(([topicId, _]) => topicId);
    
    const strongTopics = Object.entries(topicPerformance)
      .filter(([_, data]) => data.percentage >= 80)
      .map(([topicId, _]) => topicId);
    
    const scorePercentage =
      attempt.score_percentage != null
        ? attempt.score_percentage
        : attempt.total_marks > 0
          ? Math.round((attempt.marks / attempt.total_marks) * 100)
          : 0;
    const isPassed =
      attempt.status != null
        ? attempt.status === 'pass'
        : attempt.total_marks > 0 && (attempt.marks / attempt.total_marks) >= 0.6;

    const uiAttempt: UiExamPracticeAttempt = {
      id: attempt.id,
      attempt: attempt.attempt,
      questionCount: attempt.no_of_questions,
      totalMarks: attempt.total_marks,
      correctAnswers: attempt.results,
      marksObtained: attempt.marks,
      scorePercentage,
      completedAt: attempt.created_at || new Date().toISOString(),
      isPassed,
    };
    
    return {
      attempt: uiAttempt,
      questions,
      answers: uiAnswers,
      topicPerformance,
      weakTopics,
      strongTopics
    };
  } catch (error) {
    console.error('[getExamPracticeResult] Error:', error);
    throw error;
  }
}

/**
 * Get next practice attempt number and the practice ID to use for that attempt.
 * One practice row per exam: the same row is used for all attempts (attempt 1, 2, ...).
 * Returns { nextAttempt, practiceId, noSlotsConfigured }.
 * - practiceId is undefined only when no row exists for this exam.
 * - noSlotsConfigured is true when this exam has no rows in school_grade_exam_practice.
 */
export async function getNextPracticeAttemptNumber(
  userId: string,
  examId: string
): Promise<{ nextAttempt: number; practiceId: string | undefined; noSlotsConfigured?: boolean }> {
  try {
    const practices = await examRepository.getSchoolGradeExamPracticesByExamId(examId);
    if (practices.length === 0) {
      return { nextAttempt: 1, practiceId: undefined, noSlotsConfigured: true };
    }
    const practiceIds = practices.map((p) => p.id).filter(Boolean) as string[];
    const attempts = await examPracticeRepository.getExamPracticeAttemptsByUserAndPracticeIds(
      userId,
      practiceIds
    );
    const nextAttempt = attempts.length + 1;
    const practiceId = practices[0]?.id ?? undefined;
    return { nextAttempt, practiceId };
  } catch (error) {
    console.error('[getNextPracticeAttemptNumber] Error:', error);
    return { nextAttempt: 1, practiceId: undefined };
  }
}

/**
 * Select one variation per base question, preferring variations not used recently
 * This helps show different variations in daily practice
 * @param questions - Array of questions (can include both base questions and variations)
 * @param previouslyUsedQuestionIds - Optional array of question IDs that were used in previous practice sessions
 * @returns Array with one question selected from each base question group
 */
export function selectOneVariationPerBase(
  questions: UiExamPracticeQuestion[],
  previouslyUsedQuestionIds?: string[]
): UiExamPracticeQuestion[] {
  // Group questions by base question ID
  const questionsByBase: { [baseId: string]: UiExamPracticeQuestion[] } = {};
  
  questions.forEach(question => {
    const baseId = question.baseQuestionId || question.id;
    if (!questionsByBase[baseId]) {
      questionsByBase[baseId] = [];
    }
    questionsByBase[baseId].push(question);
  });
  
  // Select one question from each group, preferring unused variations
  const selected: UiExamPracticeQuestion[] = [];
  const usedIds = new Set(previouslyUsedQuestionIds || []);
  
  Object.values(questionsByBase).forEach(group => {
    // Separate unused and used questions
    const unused = group.filter(q => !usedIds.has(q.id));
    const used = group.filter(q => usedIds.has(q.id));
    
    // Prefer unused variations, fallback to used if none available
    const candidates = unused.length > 0 ? unused : used;
    
    if (candidates.length > 0) {
      // Randomly select from candidates
      const selectedQuestion = candidates[Math.floor(Math.random() * candidates.length)];
      selected.push(selectedQuestion);
    }
  });
  
  return selected;
}
