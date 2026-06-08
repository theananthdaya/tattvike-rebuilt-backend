import { questionRepository } from '@/repositories/implementations/QuestionRepositoryImpl';
import { generalLogRepository } from '@/repositories/implementations/GeneralLogRepositoryImpl';
import { topicRepository } from '@/repositories/implementations/TopicRepositoryImpl';
import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { BoardGradeSubjectTopicQuestions } from '@/lib/types/dataModels';
import { UIQuestionBankOverview, UIQuestion, UIQuestionCreateRequest, UIQuestionUpdateRequest } from '@/lib/types/uiModels';
import { mapDbQuestionToUIQuestion, mapUIQuestionCreateRequestToDbQuestion, mapUIQuestionUpdateRequestToDbQuestion } from '@/lib/utils/dataMappers';

/**
 * Question Bank Service
 * Handles question management for Platform Teachers
 */

/**
 * Get question bank overview for a subject
 */
export async function getQuestionBankOverview(
  platformTeacherId: string,
  subjectId: string
): Promise<UIQuestionBankOverview> {
  try {
    // Get subject details to retrieve subject name
    const boardSubject = await boardRepository.getBoardGradeSubjectById(subjectId);
    if (!boardSubject) {
      throw new Error(`Subject not found with ID: ${subjectId}`);
    }

    // Get all questions for this subject
    const questions = await questionRepository.getQuestionsBySubjectId(subjectId);

    // Get all topics for categorization
    const topics = await topicRepository.getTopicsByBoardSubjectId(subjectId);
    const topicMap = new Map(topics.map(t => [t.id, t.title]));

    // Calculate statistics
    const totalQuestions = questions.length;
    const needsReview = questions.filter(q => !q.explanation || !q.correct_answer).length;

    // Categorize by marks
    const categorizedByMarks: Record<string, number> = {};
    questions.forEach(question => {
      const markKey = question.mark_category.toString();
      categorizedByMarks[markKey] = (categorizedByMarks[markKey] || 0) + 1;
    });

    // Categorize by topic (using topic titles as keys)
    const categorizedByTopic: Record<string, number> = {};
    questions.forEach(question => {
      if (question.board_grade_subject_lesson_topic_id) {
        const topicTitle = topicMap.get(question.board_grade_subject_lesson_topic_id) || 'Unknown Topic';
        categorizedByTopic[topicTitle] = (categorizedByTopic[topicTitle] || 0) + 1;
      }
    });

    return {
      subjectId,
      subjectName: boardSubject.title || '',
      totalQuestions,
      needsReview,
      categorizedByMarks,
      categorizedByTopic
    };
  } catch (error) {
    console.error('[QuestionBankService] Error getting question bank overview:', error);
    throw error;
  }
}

/**
 * Get all questions for a subject
 */
export async function getQuestionsBySubjectId(
  platformTeacherId: string,
  subjectId: string
): Promise<UIQuestion[]> {
  try {
    // Get all questions for this subject
    const questions = await questionRepository.getQuestionsBySubjectId(subjectId);

    // Get all topics for this subject to map topic titles
    const topics = await topicRepository.getTopicsByBoardSubjectId(subjectId);
    const topicMap = new Map(topics.map(t => [t.id, t.title]));

    // Map to UI models
    return questions.map(q => mapDbQuestionToUIQuestion(q, topicMap.get(q.board_grade_subject_lesson_topic_id || '') || undefined));
  } catch (error) {
    console.error('[QuestionBankService] Error getting questions by subject ID:', error);
    throw error;
  }
}

/**
 * Get all questions for a topic
 */
export async function getQuestionsByTopicId(
  platformTeacherId: string,
  topicId: string
): Promise<UIQuestion[]> {
  try {
    // Get all questions for this topic
    const questions = await questionRepository.getQuestionsByTopicId(topicId);

    // Get topic to get title
    const topic = await topicRepository.getTopicById(topicId);
    const topicTitle = topic?.title;

    // Map to UI models
    return questions.map(q => mapDbQuestionToUIQuestion(q, topicTitle));
  } catch (error) {
    console.error('[QuestionBankService] Error getting questions by topic ID:', error);
    throw error;
  }
}

/**
 * Get question by ID
 */
export async function getQuestionById(
  platformTeacherId: string,
  questionId: string
): Promise<UIQuestion | null> {
  try {
    const question = await questionRepository.getQuestionById(questionId);
    if (!question) {
      return null;
    }

    // Get topic to get title
    const topic = question.board_grade_subject_lesson_topic_id 
      ? await topicRepository.getTopicById(question.board_grade_subject_lesson_topic_id)
      : null;
    const topicTitle = topic?.title;

    return mapDbQuestionToUIQuestion(question, topicTitle);
  } catch (error) {
    console.error('[QuestionBankService] Error getting question by ID:', error);
    throw error;
  }
}

/**
 * Add a new question
 */
export async function addQuestion(
  platformTeacherId: string,
  subjectId: string,
  request: UIQuestionCreateRequest
): Promise<UIQuestion> {
  try {
    // Validate required fields
    if (!request.text) {
      throw new Error('Question text is required');
    }
    if (!request.topicId) {
      throw new Error('Topic ID is required');
    }
    if (!request.markCategory) {
      throw new Error('Mark category is required');
    }
    if (!request.type) {
      throw new Error('Question type is required');
    }

    // Validate type-specific fields
    if (request.type === 'mcq') {
      if (!request.options || request.options.length === 0) {
        throw new Error('MCQ questions must have options');
      }
      if (request.correctOption === undefined || request.correctOption === null) {
        throw new Error('MCQ questions must have a correct option');
      }
    } else if (request.type === 'text') {
      if (!request.correctAnswer) {
        throw new Error('Text questions must have a correct answer');
      }
    }

    // Map UI request to DB model
    const questionData = mapUIQuestionCreateRequestToDbQuestion(request);

    // Create the question
    const question = await questionRepository.createQuestion(questionData);

    // Get topic to get title for UI model
    const topic = await topicRepository.getTopicById(request.topicId);
    const topicTitle = topic?.title;

    // Log the creation
    await generalLogRepository.createLog(
      'AddQuestion',
      `${platformTeacherId},${new Date().toISOString()},Question,${question.id},Question added to subject ${subjectId}`,
      platformTeacherId
    );

    return mapDbQuestionToUIQuestion(question, topicTitle);
  } catch (error) {
    console.error('[QuestionBankService] Error adding question:', error);
    throw error;
  }
}

/**
 * Update a question
 */
export async function updateQuestion(
  platformTeacherId: string,
  questionId: string,
  request: UIQuestionUpdateRequest
): Promise<UIQuestion> {
  try {
    // Get existing question to track changes
    const existingQuestion = await questionRepository.getQuestionById(questionId);
    if (!existingQuestion) {
      throw new Error('Question not found');
    }

    // Map UI request to DB model
    const updates = mapUIQuestionUpdateRequestToDbQuestion(request);

    // Update the question
    const updatedQuestion = await questionRepository.updateQuestion(questionId, updates);

    // Get topic to get title for UI model
    const topicId = request.topicId || updatedQuestion.board_grade_subject_lesson_topic_id;
    const topic = topicId ? await topicRepository.getTopicById(topicId) : null;
    const topicTitle = topic?.title;

    // Log the change
    await generalLogRepository.createLog(
      'UpdateQuestion',
      `${platformTeacherId},${new Date().toISOString()},Question,${questionId},${JSON.stringify(request)}`,
      platformTeacherId
    );

    return mapDbQuestionToUIQuestion(updatedQuestion, topicTitle);
  } catch (error) {
    console.error('[QuestionBankService] Error updating question:', error);
    throw error;
  }
}

/**
 * Delete a question
 */
export async function deleteQuestion(
  platformTeacherId: string,
  questionId: string
): Promise<void> {
  try {
    // Get existing question for logging
    const existingQuestion = await questionRepository.getQuestionById(questionId);
    if (!existingQuestion) {
      throw new Error('Question not found');
    }

    // Delete the question
    await questionRepository.deleteQuestion(questionId);

    // Log the deletion
    await generalLogRepository.createLog(
      'DeleteQuestion',
      `${platformTeacherId},${new Date().toISOString()},Question,${questionId},Question deleted`,
      platformTeacherId
    );
  } catch (error) {
    console.error('[QuestionBankService] Error deleting question:', error);
    throw error;
  }
}

