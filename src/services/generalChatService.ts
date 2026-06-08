import { generalChatThreadRepository } from '@/repositories/implementations/GeneralChatThreadRepositoryImpl';
import { generalChatMessageRepository } from '@/repositories/implementations/GeneralChatMessageRepositoryImpl';
import { 
  UIGeneralChatThread, 
  UIGeneralChatMessage,
  UIGeneralChatThreadCreateRequest,
  UIGeneralChatThreadUpdateRequest,
  UIGeneralChatMessageCreateRequest,
  ChatMetadata
} from '@/lib/types/uiModels';
import { 
  mapDbThreadToUi, 
  mapUiThreadToDb,
  mapUiThreadCreateRequestToDb,
  mapDbMessageToUi,
  mapUiMessageToDb
} from '@/lib/utils/dataMappers';
import { 
  AUTHENTICITY_SCORE_CONFIG,
  THREAD_TITLE_CONFIG,
} from '@/config/generalChatConfig';

/**
 * Service for managing general chat threads and messages
 * Handles thread creation, message saving, and authenticity score tracking
 */

/**
 * Create a new chat thread
 * @param userId The user ID
 * @param title Optional thread title (auto-generated if not provided)
 * @returns The created thread
 */
export async function createThread(
  userId: string,
  title?: string
): Promise<UIGeneralChatThread> {
  try {
    // Generate default title using config format pattern
    const defaultTitle = title || `Chat ${new Date().toLocaleDateString()}`;
    const request: UIGeneralChatThreadCreateRequest = {
      userId,
      title: defaultTitle,
    };

    const dbThread = mapUiThreadCreateRequestToDb(request);
    const created = await generalChatThreadRepository.createThread(dbThread);
    return mapDbThreadToUi(created);
  } catch (error) {
    console.error('[generalChatService] Error creating thread:', error);
    throw error;
  }
}

/**
 * Get all threads for a user
 * @param userId The user ID
 * @param status Optional status filter
 * @returns Array of threads
 */
export async function getThreads(
  userId: string,
  status?: 'active' | 'archived'
): Promise<UIGeneralChatThread[]> {
  try {
    const threads = await generalChatThreadRepository.getThreadsByUserId(userId, status);
    return threads.map(mapDbThreadToUi);
  } catch (error) {
    console.error('[generalChatService] Error getting threads:', error);
    throw error;
  }
}

/**
 * Get a thread by ID
 * @param threadId The thread ID
 * @returns The thread or null if not found
 */
export async function getThreadById(threadId: string): Promise<UIGeneralChatThread | null> {
  try {
    const thread = await generalChatThreadRepository.getThreadById(threadId);
    if (!thread) {
      return null;
    }
    return mapDbThreadToUi(thread);
  } catch (error) {
    console.error('[generalChatService] Error getting thread:', error);
    throw error;
  }
}

/**
 * Get all messages for a thread
 * @param threadId The thread ID
 * @returns Array of messages
 */
export async function getThreadMessages(threadId: string): Promise<UIGeneralChatMessage[]> {
  try {
    const messages = await generalChatMessageRepository.getMessagesByThreadId(threadId);
    return messages.map(mapDbMessageToUi);
  } catch (error) {
    console.error('[generalChatService] Error getting thread messages:', error);
    throw error;
  }
}

/**
 * Get last N messages for a thread (for context)
 * @param threadId The thread ID
 * @param limit Number of messages to retrieve
 * @returns Array of messages
 */
export async function getLastMessages(
  threadId: string,
  limit: number = 6
): Promise<UIGeneralChatMessage[]> {
  try {
    const messages = await generalChatMessageRepository.getLastMessages(threadId, limit);
    return messages.map(mapDbMessageToUi);
  } catch (error) {
    console.error('[generalChatService] Error getting last messages:', error);
    throw error;
  }
}

/**
 * Save a message to a thread
 * @param threadId The thread ID
 * @param message The message data
 * @returns The saved message
 */
export async function saveMessage(
  threadId: string,
  message: UIGeneralChatMessageCreateRequest
): Promise<UIGeneralChatMessage> {
  try {
    const dbMessage = mapUiMessageToDb({
      ...message,
      id: '',
      threadId,
      createdAt: new Date().toISOString(),
    });
    
    const saved = await generalChatMessageRepository.createMessage(dbMessage);
    
    // Update thread's updated_at timestamp
    await generalChatThreadRepository.updateThread(threadId, {
      updated_at: new Date().toISOString(),
    });
    
    return mapDbMessageToUi(saved);
  } catch (error) {
    console.error('[generalChatService] Error saving message:', error);
    throw error;
  }
}

/**
 * Update thread authenticity score
 * @param threadId The thread ID
 * @param score The new authenticity score (0-100)
 * @returns The updated thread
 */
export async function updateThreadAuthenticityScore(
  threadId: string,
  score: number
): Promise<UIGeneralChatThread> {
  try {
    // Clamp score using config bounds
    const clampedScore = Math.max(
      AUTHENTICITY_SCORE_CONFIG.MIN_SCORE, 
      Math.min(AUTHENTICITY_SCORE_CONFIG.MAX_SCORE, score)
    );
    
    const updated = await generalChatThreadRepository.updateThread(threadId, {
      authenticity_score: clampedScore,
    });
    
    return mapDbThreadToUi(updated);
  } catch (error) {
    console.error('[generalChatService] Error updating authenticity score:', error);
    throw error;
  }
}

/**
 * Adjust authenticity score based on metadata flag
 * @param threadId The thread ID
 * @param metadata The message metadata
 * @returns The updated thread
 */
export async function adjustAuthenticityScore(
  threadId: string,
  metadata: ChatMetadata
): Promise<UIGeneralChatThread> {
  try {
    const thread = await generalChatThreadRepository.getThreadById(threadId);
    if (!thread) {
      throw new Error('Thread not found');
    }

    const currentScore = thread.authenticity_score || AUTHENTICITY_SCORE_CONFIG.INITIAL_SCORE;
    let newScore = currentScore;
    let adjustmentReason = 'no change';

    // Adjust based on authenticity flag (using config values)
    if (metadata.authenticity_flag === 'copy_paste_attempt') {
      newScore = currentScore + AUTHENTICITY_SCORE_CONFIG.ADJUSTMENTS.COPY_PASTE_PENALTY;
      adjustmentReason = `copy_paste_attempt (${AUTHENTICITY_SCORE_CONFIG.ADJUSTMENTS.COPY_PASTE_PENALTY} points)`;
    } else if (metadata.next_step_type === 'checkpoint' && metadata.authenticity_flag === 'clean') {
      newScore = currentScore + AUTHENTICITY_SCORE_CONFIG.ADJUSTMENTS.CHECKPOINT_BONUS;
      adjustmentReason = `successful checkpoint (${AUTHENTICITY_SCORE_CONFIG.ADJUSTMENTS.CHECKPOINT_BONUS} points)`;
    }
    
    // Clamp score to min/max bounds
    newScore = Math.max(AUTHENTICITY_SCORE_CONFIG.MIN_SCORE, Math.min(AUTHENTICITY_SCORE_CONFIG.MAX_SCORE, newScore));

    // Log the adjustment for debugging
    if (newScore !== currentScore) {
      console.log(`[generalChatService] Authenticity score adjusted for thread ${threadId}:`, {
        currentScore,
        newScore,
        adjustment: newScore - currentScore,
        reason: adjustmentReason,
        authenticityFlag: metadata.authenticity_flag,
        nextStepType: metadata.next_step_type,
      });
    } else {
      console.log(`[generalChatService] Authenticity score unchanged for thread ${threadId}:`, {
        currentScore,
        authenticityFlag: metadata.authenticity_flag,
        nextStepType: metadata.next_step_type,
        reason: 'no matching adjustment conditions',
      });
    }

    return await updateThreadAuthenticityScore(threadId, newScore);
  } catch (error) {
    console.error('[generalChatService] Error adjusting authenticity score:', error);
    throw error;
  }
}

/**
 * Archive a thread
 * @param threadId The thread ID
 * @returns The archived thread
 */
export async function archiveThread(threadId: string): Promise<UIGeneralChatThread> {
  try {
    const archived = await generalChatThreadRepository.archiveThread(threadId);
    return mapDbThreadToUi(archived);
  } catch (error) {
    console.error('[generalChatService] Error archiving thread:', error);
    throw error;
  }
}

/**
 * Unarchive a thread
 * @param threadId The thread ID
 * @returns The unarchived thread
 */
export async function unarchiveThread(threadId: string): Promise<UIGeneralChatThread> {
  try {
    const unarchived = await generalChatThreadRepository.unarchiveThread(threadId);
    return mapDbThreadToUi(unarchived);
  } catch (error) {
    console.error('[generalChatService] Error unarchiving thread:', error);
    throw error;
  }
}

/**
 * Update thread title (auto-generated from first message)
 * @param threadId The thread ID
 * @param title The new title
 * @returns The updated thread
 */
export async function updateThreadTitle(
  threadId: string,
  title: string
): Promise<UIGeneralChatThread> {
  try {
    const updated = await generalChatThreadRepository.updateThread(threadId, {
      title,
    });
    return mapDbThreadToUi(updated);
  } catch (error) {
    console.error('[generalChatService] Error updating thread title:', error);
    throw error;
  }
}


