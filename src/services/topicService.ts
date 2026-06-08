import { TopicWithProgress, UITopic } from '@/lib/types/uiModels';
import { StudentTopicProgress, BoardGradeSubjectLessonTopics } from '@/lib/supabase';
import { topicRepository } from '@/repositories/implementations/TopicRepositoryImpl';
import { mapDbTopicToUITopic } from '@/lib/utils/dataMappers';

export async function getTopicWithProgress(userId: string, topicId: string): Promise<TopicWithProgress | null> {
  // Get topic data model directly to access lesson information if needed
  const topicData = await topicRepository.getTopicById(topicId);
  if (!topicData) return null;
  
  const topic = mapDbTopicToUITopic(topicData);
  const progress = await getTopicProgress(userId, topicId);
  
  // Extract lesson order number from data model if available
  const lessonOrderNumber = (topicData as any).board_grade_subject_lesson?.order_number;
  
  return {
    id: topic.id,
    title: topic.title,
    description: topic.description || '',
    content: topic.content || '',
    order_number: topic.order,
    status: (progress?.status as TopicWithProgress['status']) || 'Not Started',
    practiceAttempts: progress?.practice_attempts || 0,
    lessonOrderNumber,
    // ...other fields as needed
  };
}

export async function updateTopicProgress(userId: string, topicId: string, status: string): Promise<StudentTopicProgress> {
  return topicRepository.updateTopicProgress(userId, topicId, status);
}

export async function updateTopicStatus(userId: string, topicId: string, status: TopicWithProgress['status'], practiceAttempts?: number) {
  return topicRepository.updateTopicProgress(userId, topicId, status, practiceAttempts);
}

export async function markTopicAsTaught(userId: string, topicId: string): Promise<StudentTopicProgress> {
  return topicRepository.updateTopicProgress(userId, topicId, 'Taught');
}

export async function getTopicProgress(userId: string, topicId: string): Promise<StudentTopicProgress | null> {
  return topicRepository.getTopicProgress(userId, topicId);
}

// Get topics for a lesson
export async function getTopics(lessonId: string): Promise<UITopic[]> {
  try {
    const topics = await topicRepository.getTopics(lessonId);
    return topics.map(mapDbTopicToUITopic);
  } catch (error) {
    console.error('[topicService] Error getting topics:', error);
    throw error;
  }
}

// Get a specific topic
export async function getTopicById(topicId: string): Promise<UITopic | null> {
  try {
    const topic = await topicRepository.getTopicById(topicId);
    if (!topic) return null;
    return mapDbTopicToUITopic(topic);
  } catch (error) {
    console.error('[topicService] Error getting topic by ID:', error);
    throw error;
  }
}

/**
 * Get all topics for a board subject (across all lessons) as UI models
 * @param boardSubjectId The board_grade_subject.id
 * @returns Array of UI topic models
 */
export async function getTopicsByBoardSubjectId(boardSubjectId: string): Promise<UITopic[]> {
  try {
    const topics = await topicRepository.getTopicsByBoardSubjectId(boardSubjectId);
    return topics.map(mapDbTopicToUITopic);
  } catch (error) {
    console.error('[topicService] Error getting topics by board subject ID:', error);
    throw error;
  }
}