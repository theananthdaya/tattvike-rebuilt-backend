import { chatMessageRepository } from '@/repositories/implementations/ChatMessageRepositoryImpl';
import { UiChatMessage } from '@/lib/types/uiModels';
import { mapDbChatMessageToUiChatMessage, mapUiChatMessageToDbChatMessage } from '@/lib/utils/dataMappers';
import * as revisionApiService from './revisionApiService';
import {
  RevisionStartRequest,
  RevisionStartResponse,
  RevisionWebSocketResponse
} from '@/types/revisionApi';

/**
 * Service for managing chat message operations
 */

/**
 * Get chat history for a topic for a specific user
 * @param userId The user ID
 * @param topicId The topic ID
 * @returns Array of chat messages
 */
export async function getChatHistory(
  userId: string,
  topicId: string,
): Promise<UiChatMessage[]> {
  console.log(`[getChatHistory] Getting chat history for user ${userId}, topic ${topicId}'}`);

  try {
    const messages = await chatMessageRepository.getTopicChatHistory(userId, topicId);
    return messages.map(mapDbChatMessageToUiChatMessage);
  } catch (error) {
    console.error(`[getChatHistory] Error getting chat history for topic ${topicId}`, error);
    return [];
  }
}

/**
 * Save a chat message for a specific user and topic
 * @param userId The user ID
 * @param topicId The topic ID
 * @param isExamTopic Whether the topic is an exam topic
 * @param message The message to save
 * @returns The saved message
 */
export async function saveChatMessage(
  userId: string,
  topicId: string,
  isExamTopic: boolean,
  message: Omit<UiChatMessage, 'id'>
): Promise<UiChatMessage> {
  console.log(`[saveChatMessage] Saving chat message for user ${userId}, topic ${topicId}${isExamTopic ? `, exam ${isExamTopic}` : ''}`);

  try {
    const dbMessage = mapUiChatMessageToDbChatMessage(message, userId, topicId, isExamTopic);
    const savedMessage = await chatMessageRepository.saveChatMessage(userId, topicId, isExamTopic, dbMessage);
    return mapDbChatMessageToUiChatMessage(savedMessage);
  } catch (error) {
    console.error(`[saveChatMessage] Error saving chat message for topic ${topicId}`, error);
    throw error;
  }
}

/**
 * Start a new revision session
 */
export async function startRevisionSession(
  request: RevisionStartRequest
): Promise<RevisionStartResponse> {
  return await revisionApiService.startRevisionSession(request);
}

/**
 * Generate a unique session ID for a revision session
 */
export function generateSessionId(topicId: string, userId: string): string {
  return revisionApiService.generateSessionId(topicId, userId);
}

/**
 * WebSocket connection for revision chat
 */
export function createRevisionWebSocket(
  sessionId: string,
  onMessage: (data: RevisionWebSocketResponse) => void,
  onError: (error: Event) => void,
  onClose: () => void
): WebSocket {
  return revisionApiService.createRevisionWebSocket(sessionId, onMessage, onError, onClose);
}

/**
 * Send a message through the WebSocket
 */
export function sendWebSocketMessage(ws: WebSocket, message: string) {
  revisionApiService.sendWebSocketMessage(ws, message);
}