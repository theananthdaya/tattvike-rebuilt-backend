/**
 * useRevisionChat Hook
 * 
 * This hook manages AI revision chat functionality with full language persistence support.
 * 
 * LANGUAGE PERSISTENCE IMPLEMENTATION:
 * ====================================
 * 
 * 1. **localStorage Storage**: User's language preference is stored in localStorage
 *    using the key 'userPreferredLanguage'. This ensures the preference persists
 *    across page refreshes and browser sessions.
 * 
 * 2. **Initialization**: On hook initialization, the language preference is read
 *    from localStorage. If not found, defaults to 'English'.
 * 
 * 3. **Language Change**: When user changes language via changeLanguage():
 *    - Saves new preference to localStorage immediately
 *    - Updates local state (selectedLanguage)
 *    - If in an active session, starts a new session with the new language
 * 
 * 4. **API Integration**: The preferred_language is sent in ALL API requests:
 *    - startRevisionSession (new sessions)
 *    - continueRevisionSession (continuing sessions)
 *    - Backend updates session_language in database accordingly
 * 
 * 5. **Session Resumption**: When resuming a session:
 *    - Frontend sends preferred_language from localStorage
 *    - Backend compares with session_language in database
 *    - If they match, session continues in that language
 *    - If they differ, backend creates new session with new language
 * 
 * USAGE EXAMPLE:
 * ==============
 * const { selectedLanguage, changeLanguage } = useRevisionChat({ ... });
 * 
 * // Change language - automatically persists to localStorage
 * changeLanguage('Tamil');
 * 
 * // On page refresh, language is automatically restored from localStorage
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { getConceptsWithProgress, markConceptAsReviewed } from '@/services/conceptService';
import { getExamTopicConceptsWithProgress, markExamTopicConceptAsReviewed } from '@/services/examConceptService';
import {
  getChatHistory,
  saveChatMessage,
  startRevisionSession,
  generateSessionId,
  createRevisionWebSocket,
  sendWebSocketMessage,
} from '@/services/chatService';



import { UiConceptWithProgress, UiChatMessage } from '@/lib/types/uiModels';
import {
  RevisionStartResponse,
  RevisionResponseMessage,
  RevisionButton,
  RevisionWebSocketResponse,
  RevisionResponseImage,
  RevisionStartRequest
} from '@/types/revisionApi';
import { toast } from 'sonner';

interface UseRevisionChatProps {
  topicId: string;
  topicTitle: string;
  examId?: string;
}

export interface ChatMessage {
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  messageType?: 'response' | 'buttons' | 'followup' | 'concept_section' | 'transition' | 'mastery_feedback' | 'mastery_buttons';
  section?: string;
  buttons?: RevisionButton[];
  suggestedQuestions?: string[];
  images?: RevisionResponseImage[];
}

// Normalize any backend content into a safe string for rendering
function normalizeContentToString(content: unknown): string {
  if (typeof content === 'string') return content;
  if (content == null) return '';
  if (Array.isArray(content)) {
    return content.map((item) => normalizeContentToString(item)).join('\n');
  }
  if (typeof content === 'object') {
    const obj = content as Record<string, unknown>;
    if (typeof obj.markdown === 'string') return obj.markdown as string;
    if (typeof obj.text === 'string') return obj.text as string;
    if (typeof obj.message === 'string') return obj.message as string;
  }
  try {
    return JSON.stringify(content);
  } catch {
    return String(content);
  }
}


/**
 * Unified hook for managing AI revision chat functionality
 * Combines concept management, chat history, and real-time WebSocket communication
 */
// Constants for localStorage keys
const LANGUAGE_PREFERENCE_KEY = 'userPreferredLanguage';
const DEFAULT_LANGUAGE = 'English';

/**
 * Get user's saved language preference from localStorage
 */
function getSavedLanguagePreference(): string {
  try {
    const saved = localStorage.getItem(LANGUAGE_PREFERENCE_KEY);
    return saved || DEFAULT_LANGUAGE;
  } catch (error) {
    console.warn('[getSavedLanguagePreference] Failed to read from localStorage:', error);
    return DEFAULT_LANGUAGE;
  }
}

/**
 * Save user's language preference to localStorage
 */
function saveLanguagePreference(language: string): void {
  try {
    localStorage.setItem(LANGUAGE_PREFERENCE_KEY, language);
    console.log('[saveLanguagePreference] Saved language preference:', language);
  } catch (error) {
    console.error('[saveLanguagePreference] Failed to write to localStorage:', error);
  }
}

export function useRevisionChat({ topicId, topicTitle, examId }: UseRevisionChatProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id;

  // WebSocket and session state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isLoadingConceptSwitch, setIsLoadingConceptSwitch] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);  // ✅ Updated to be mutable - set by backend
  const conversationCountRef = useRef(0);
  const [sessionData, setSessionData] = useState<RevisionStartResponse | null>(null);
  const [currentConcept, setCurrentConcept] = useState<string | null>(null);
  const [isSessionComplete, setIsSessionComplete] = useState(false);
  // ✅ Initialize language from localStorage
  const [selectedLanguage, setSelectedLanguage] = useState<string>(() => getSavedLanguagePreference());
  const [sessionLanguage, setSessionLanguage] = useState<string>(() => getSavedLanguagePreference());
  const wsRef = useRef<WebSocket | null>(null);
  const sessionStartedRef = useRef<boolean>(false);
  const audioMessageHandlerRef = useRef<((data: any) => void) | null>(null);

  // Create query keys
  const conceptsQueryKey = ['concepts-with-progress', userId, topicId, examId];
  const chatQueryKey = ['chat-history', userId, topicId, examId];

  // Get concepts with progress
  const {
    data: concepts = [],
    isLoading: isLoadingConcepts
  } = useQuery<UiConceptWithProgress[]>({
    queryKey: conceptsQueryKey,
    queryFn: () => {
      if (!userId) throw new Error('User not authenticated');
      if (examId) {
        return getExamTopicConceptsWithProgress(userId, topicId, examId);
      }
      return getConceptsWithProgress(userId, topicId);
    },
    enabled: !!userId && !!topicId,
  });

  // Get chat history (optional - only if you want to load old messages)
  const {
    data: historicalMessages = [],
    isLoading: isLoadingMessages
  } = useQuery<UiChatMessage[]>({
    queryKey: chatQueryKey,
    queryFn: () => {
      if (!userId) throw new Error('User not authenticated');
      return getChatHistory(userId, topicId);
    },
    enabled: !!userId && !!topicId,
  });

  // Mark concept as reviewed mutation
  const markConceptMutation = useMutation({
    mutationFn: (conceptId: string) => {
      if (!userId) throw new Error('User not authenticated');
      if (examId) {
        return markExamTopicConceptAsReviewed(userId, topicId, conceptId, examId);
      }
      return markConceptAsReviewed(userId, topicId, conceptId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: conceptsQueryKey });
      toast.success('Concept marked as reviewed');
    },
    onError: (error) => {
      console.error('Failed to mark concept as reviewed:', error);
      toast.error('Failed to update concept progress');
    },
  });

  // [Removed redundant saveChatMessage call]


  // Track which session the WebSocket is currently connected to
  const connectedSessionIdRef = useRef<string | null>(null);

  // Initialize WebSocket connection
  const initializeWebSocket = useCallback((actualSessionId: string) => {
    // If we have an open connection...
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      // ...check if it's for the same session
      if (connectedSessionIdRef.current === actualSessionId) {
        console.log('[useRevisionChat] WebSocket already connected to session:', actualSessionId);
        return wsRef.current;
      }

      console.log('[useRevisionChat] Closing existing WebSocket (session mismatch)', {
        old: connectedSessionIdRef.current,
        new: actualSessionId
      });

      // Close existing connection if it belongs to a different session
      wsRef.current.close();
      wsRef.current = null;
      connectedSessionIdRef.current = null;
    }

    console.log('[useRevisionChat] Initializing WebSocket connection with session:', actualSessionId);

    wsRef.current = createRevisionWebSocket(
      actualSessionId,  // ✅ Use actual session_id from backend, not state variable
      (data: RevisionWebSocketResponse) => {
        // ✅ Validate EVERY incoming response against the active session ID
        // The backend now includes session_id in all responses.
        // If it doesn't match the current active session (actualSessionId), we discard it.
        // This prevents "concept bleed" where a slow response for Concept A
        // arrives after the user has switched to Concept B.
        if (data.session_id && data.session_id !== actualSessionId) {
          console.warn(`[useRevisionChat] 🛑 Ignoring response for inactive session: ${data.session_id} (active: ${actualSessionId})`);
          return;
        }

        console.log('[useRevisionChat] WebSocket response valid for current session:', data);
        console.log('[useRevisionChat] Current stage:', data.current_stage);
        console.log('[useRevisionChat] Message format:', data.message_format);

        // ✅ Extract and store session_language for TTS
        if (data.session_language) {
          console.log('[useRevisionChat] 🔊 Session language from backend:', data.session_language);
          setSessionLanguage(data.session_language);
        }

        // Handle message type responses
        if (data.type === 'message') {
          let aiMessages: ChatMessage[] = [];

          // Handle array content (multiple_bubbles format)
          if (Array.isArray(data.content)) {
            console.log('[useRevisionChat] Processing multiple_bubbles format');
            console.log('[useRevisionChat] Number of messages:', data.content.length);
            console.log('[useRevisionChat] Message types:', data.content.map(m => m.message_type));

            aiMessages = data.content.map((msg, index) => {
              console.log(`[useRevisionChat] Message ${index}:`, {
                type: msg.message_type,
                section: msg.section,
                contentPreview: msg.assistant_message.substring(0, 50) + '...',
                hasButtons: !!msg.buttons
              });

              return {
                content: msg.assistant_message,
                sender: 'ai' as const,
                timestamp: new Date(),
                messageType: msg.message_type,
                section: msg.section,
                buttons: msg.buttons,
                suggestedQuestions: msg.buttons?.map(b => b.text),
                images: msg.images,
              };
            });
          }
          // Handle string content (single message format - quiz questions)
          else if (typeof data.content === 'string') {
            console.log('[useRevisionChat] Processing single message format (quiz)');
            console.log('[useRevisionChat] Content length:', data.content.length);
            aiMessages = [{
              content: data.content,
              sender: 'ai' as const,
              timestamp: new Date(),
              messageType: 'response',
            }];
          }
          else {
            console.error('[useRevisionChat] Unexpected content type:', typeof data.content);
            console.error('[useRevisionChat] Content:', data.content);
            toast.error('Received unexpected response format');
            setIsThinking(false);
            return;
          }

          // Filter out unwanted backend "Session completed" messages
          const filteredMessages = aiMessages.filter(msg => {
            // Skip messages that match the "Session completed. You mastered X out of Y concepts" pattern
            if (msg.content && msg.content.includes('Session completed') && msg.content.includes('mastered')) {
              console.log('[useRevisionChat] 🚫 Filtering out backend session completion message');
              return false;
            }
            // Filter out mastery buttons
            if (msg.messageType === 'mastery_buttons') {
              console.log('[useRevisionChat] 🚫 Filtering out mastery buttons');
              return false;
            }
            // Filter out specific forbidden buttons by text
            if (msg.buttons && msg.buttons.some(b =>
              b.text.includes('provide a few more questions') ||
              b.text.includes('move to the next concept'))) {
              console.log('[useRevisionChat] 🚫 Filtering out specific completion buttons');
              return false;
            }
            return true;
          });

          console.log('[useRevisionChat] Adding', filteredMessages.length, 'messages to chat (filtered from', aiMessages.length, ')');
          setMessages((prev) => {
            if (data.concept_switched) {
              console.log('[useRevisionChat] 🔄 Concept switched! Clearing previous chat history.');
              // Filter out initial concept section header if present for new concept
              const finalMessages = filteredMessages.filter((msg, index) => {
                if (index === 0 && msg.messageType === 'concept_section') {
                  return false;
                }
                return true;
              });
              return [...finalMessages];
            }
            console.log('[useRevisionChat] Previous message count:', prev.length);
            console.log('[useRevisionChat] New message count:', prev.length + filteredMessages.length);
            return [...prev, ...filteredMessages];
          });
          conversationCountRef.current = data.conversation_count || conversationCountRef.current;
          setIsThinking(false);

          // Auto-saving of AI responses handled by backend now
          /* if (userId && topicId) {
             // ... removed ...
          } */
        }
        // Handle transcription results
        else if (data.type === 'transcription') {
          console.log('[useRevisionChat] Transcription received:', data);
          // Transcription will be handled by the audio recording hook
          // We just pass it through via a callback if provided
          if (audioMessageHandlerRef.current) {
            audioMessageHandlerRef.current(data);
          }
        }
        // Handle audio status updates
        else if (data.type === 'audio_status') {
          console.log('[useRevisionChat] Audio status:', data);
          if (audioMessageHandlerRef.current) {
            audioMessageHandlerRef.current(data);
          }
        }
        // Handle error responses
        else if (data.type === 'error') {
          console.error('[useRevisionChat] Backend error:', data);
          const errorMessage = typeof data.content === 'string'
            ? data.content
            : 'An error occurred. Please try again.';
          toast.error(errorMessage);
          setIsThinking(false);
          // Also notify audio handler if it's an audio-related error
          if (audioMessageHandlerRef.current) {
            audioMessageHandlerRef.current(data);
          }
        }
        // Handle session complete
        else if (data.type === 'complete' || data.type === 'session_complete') { // Handle both types just in case
          console.log('[useRevisionChat] Session complete:', data);

          if (data.concept) {
            setCurrentConcept(data.concept as string);
          }

          // Use backend summary if available, otherwise fallback to default
          // We prioritize data.summary, then check session_summary, then fallback
          const summaryContent = data.summary || (data as any).session_summary || 'Session completed. What would you like to do next?';


          // Update session completion state without adding explicit buttons/message to chat
          // (User requested to hide "Session completed" message and buttons)

          setIsSessionComplete(true);
          setIsThinking(false);
        }
        // Unknown type
        else {
          console.warn('[useRevisionChat] Unknown response type:', data.type);
          setIsThinking(false);
        }
      },
      (error) => {
        console.error('[useRevisionChat] WebSocket error:', error);
        toast.error('Connection error. Please try again.');
        setIsThinking(false);
        // Reset connected session on error/close to allow reconnect
        connectedSessionIdRef.current = null;
      },
      () => {
        console.log('[useRevisionChat] WebSocket closed');
        connectedSessionIdRef.current = null;
      }
    );

    // Store the session ID we just connected to
    connectedSessionIdRef.current = actualSessionId;

    return wsRef.current;
  }, [userId, topicId]);  // ✅ Removed sessionId from deps since it's passed as param

  // Cleanup WebSocket on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        console.log('[useRevisionChat] Cleaning up WebSocket connection');
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, []);

  // Load chat history for resumed sessions
  const loadChatHistory = useCallback(async (sessionId: string) => {
    try {
      console.log('[useRevisionChat] Loading history for session:', sessionId);

      const apiUrl = import.meta.env.VITE_API_BASE_URL || 'https://tattvik-ai-backend-session.onrender.com';
      const response = await fetch(
        `${apiUrl}/api/revision/history/${sessionId}`
      );

      if (!response.ok) {
        throw new Error(`Failed to load history: ${response.status}`);
      }

      const data = await response.json();
      console.log('[useRevisionChat] History loaded:', data);
      console.log('[useRevisionChat] Number of turns:', data.history?.length);

      // Set session language from history response if available
      if (data.session_language) {
        console.log('[useRevisionChat] Restoring session language from history:', data.session_language);
        setSessionLanguage(data.session_language);
      }

      // Convert history to ChatMessage format
      const historyMessages: ChatMessage[] = [];

      data.history?.forEach((turn: any) => {
        // Add user message if exists
        if (turn.user_message && turn.user_message !== null && turn.user_message !== 'null') {
          historyMessages.push({
            content: turn.user_message,
            sender: 'user',
            timestamp: new Date(turn.timestamp),
          });
        }

        // Add assistant message if exists
        if (turn.assistant_message) {
          // Handle both string and array formats
          if (Array.isArray(turn.assistant_message)) {
            // If array, extract messages
            turn.assistant_message.forEach((msg: any) => {
              historyMessages.push({
                content: msg.assistant_message || '',
                sender: 'ai',
                timestamp: new Date(turn.timestamp),
                messageType: msg.message_type,
                buttons: msg.buttons,
                section: msg.section,
                images: msg.images,
              });
            });
          } else {
            // If string, add directly
            historyMessages.push({
              content: turn.assistant_message,
              sender: 'ai',
              timestamp: new Date(turn.timestamp),
              messageType: turn.message_type,
              buttons: turn.buttons,
              section: turn.section,
              images: turn.images,
            });
          }
        }
      });

      // Filter out initial concept section header
      const filteredHistory = historyMessages.filter((msg, index) => {
        if (index === 0 && msg.messageType === 'concept_section') {
          return false;
        }
        // Filter out session completion text
        if (msg.content && msg.content.includes('Session completed') && msg.content.includes('mastered')) {
          return false;
        }
        // Filter out mastery buttons
        if (msg.messageType === 'mastery_buttons') {
          return false;
        }
        // Filter out specific forbidden buttons by text
        if (msg.buttons && msg.buttons.some(b =>
          b.text.includes('provide a few more questions') ||
          b.text.includes('move to the next concept'))) {
          return false;
        }
        return true;
      });

      console.log('[useRevisionChat] Converted to', filteredHistory.length, 'messages');
      setMessages(filteredHistory);
      return filteredHistory.length;
    } catch (error) {
      console.error('[useRevisionChat] Error loading history:', error);
      toast.error('Failed to load conversation history');
      return 0;
    }
  }, []);

  // Helper to get storage key
  const getSessionStorageKey = useCallback((conceptId?: string | null) => {
    if (!userId || !topicId) return null;
    if (conceptId) {
      return `revision_session_${userId}_${topicId}_${conceptId}`;
    }
    // Fallback for general topic sessions
    return `revision_session_${userId}_${topicId}_general`;
  }, [userId, topicId]);

  // Ref to hold the pending language change
  const pendingLanguageChangeRef = useRef<string | null>(null);

  // Language change handler
  const changeLanguage = useCallback(async (newLanguage: string) => {
    console.log('[useRevisionChat] Language change requested:', { from: selectedLanguage, to: newLanguage });

    if (newLanguage === selectedLanguage) {
      console.log('[useRevisionChat] Language unchanged, skipping');
      return;
    }

    // ✅ Save to localStorage for persistence across page refreshes
    saveLanguagePreference(newLanguage);

    // Update language selection
    setSelectedLanguage(newLanguage);
    // Store the pending language change
    pendingLanguageChangeRef.current = newLanguage;

    // If we have an active session, start a new one with the new language
    if (sessionId && currentConcept) {
      console.log('[useRevisionChat] Starting new session with language change to:', newLanguage);
      // Reset session state for fresh context
      sessionStartedRef.current = false;
      setMessages([]);
      setSessionId(null);
      conversationCountRef.current = 0;

      // The startSession function will check pendingLanguageChangeRef and use it
      await startSession(currentConcept, undefined, true, false);
    }
  }, [selectedLanguage, sessionId, currentConcept]);


  // [Removed ambiguous initial session loader - we now load specific sessions in startSession]

  // Start a new revision session
  const startSession = useCallback(async (
    concept?: string,
    explicitConceptId?: string,
    force: boolean = false,
    restart: boolean = false
  ) => {
    if (sessionStartedRef.current && !force && !restart) {
      console.log('[useRevisionChat] Session already started, skipping');
      return;
    }

    // Check if there's a pending language change and use it, otherwise use current selectedLanguage
    const languageToUse = pendingLanguageChangeRef.current || selectedLanguage;
    // Clear the pending change after using it
    if (pendingLanguageChangeRef.current) {
      console.log('[useRevisionChat] Using pending language change:', pendingLanguageChangeRef.current);
      pendingLanguageChangeRef.current = null;
    }

    console.log('[useRevisionChat] startSession called!', {
      hasUser: !!user,
      userId: user?.id,
      topicTitle,
      concept,
      explicitConceptId,
      language: languageToUse
    });

    if (!userId) {
      console.warn('[useRevisionChat] No user ID, cannot start session');
      toast.error('Please log in to start a revision session');
      return;
    }

    sessionStartedRef.current = true;
    setIsThinking(true);

    // Set concept switching loading state when switching to a specific concept
    if (concept && currentConcept && concept !== currentConcept) {
      setIsLoadingConceptSwitch(true);
    }

    if (concept) {
      console.log('[useRevisionChat] Optimistically setting current concept:', concept);
      setCurrentConcept(concept);
    }

    try {
      // Determine concept ID: use explicit one if provided, otherwise try to lookup by title (fallback)
      let conceptId = explicitConceptId;

      if (!conceptId && concept && concepts.length > 0) {
        console.log('[useRevisionChat] Finding ID for concept title:', concept);
        const matchingConcept = concepts.find(c => c.title === concept);
        if (matchingConcept) {
          conceptId = matchingConcept.id;
          console.log('[useRevisionChat] Found matching ID:', conceptId);
        } else {
          console.warn('[useRevisionChat] Concept ID not found for title:', concept);
        }
      }

      // Fallback: If concept ID is still missing, use the concept title as ID
      // This prevents blocking the flow if the frontend data is out of sync, 
      // allowing the backend to handle it (or fail with a clear 422 if it strictly needs a UUID)
      if (concept && !conceptId) {
        console.warn('[useRevisionChat] Concept ID missing. Using title as ID fallback:', concept);
        conceptId = concept;
      }


      // Check for stored session ID for THIS specific concept
      const storageKey = getSessionStorageKey(conceptId);
      const storedSessionId = storageKey ? localStorage.getItem(storageKey) : null;

      // Use stored session ID for this concept if available
      // We explicitly ignore the current 'sessionId' state because we want to switch context
      // to the target concept's session, not carry over the previous one.
      const sessionIdToUse = storedSessionId || null;

      console.log('[useRevisionChat] Starting session with:', {
        topic: topicTitle,
        topic_id: topicId,
        student_id: userId,
        concept,
        concept_id: conceptId,
        session_id: sessionIdToUse,
        conversation_count: 0,
      });

      let response: RevisionStartResponse;

      try {
        response = await startRevisionSession({
          topic: topicTitle,
          topic_id: topicId, // Pass topic ID
          student_id: userId,
          concept,
          concept_id: conceptId,
          session_id: restart ? null : sessionIdToUse, // Force null session_id if restarting
          conversation_count: 0,
          restart, // Pass restart flag
          preferred_language: languageToUse, // Use languageToUse instead of selectedLanguage
        });
      } catch (err) {
        // If we tried to resume a session and it failed (e.g. 404 or expired), 
        // try again with a clean slate if we had a session ID
        if (sessionIdToUse) {
          console.warn('[useRevisionChat] Failed to resume session. Trying new session...', err);
          if (storageKey) localStorage.removeItem(storageKey);
          setSessionId(null);

          response = await startRevisionSession({
            topic: topicTitle,
            topic_id: topicId,
            student_id: userId,
            concept,
            concept_id: conceptId,
            session_id: null,
            conversation_count: 0,
            preferred_language: languageToUse, // Use languageToUse in fallback call too
          });
        } else {
          throw err;
        }
      }

      console.log('[useRevisionChat] Received response:', response);
      console.log('[useRevisionChat] Conversation count:', response.conversation_count);
      console.log('[useRevisionChat] Session ID:', response.session_id);
      console.log('[useRevisionChat] Session language:', response.session_language);

      // Update session language if provided or infer from request for new sessions
      if (response.session_language) {
        setSessionLanguage(response.session_language);
      } else if (response.conversation_count === 0 || restart) {
        // If starting fresh and backend didn't return language, assume it respected our request
        setSessionLanguage(languageToUse);
      }

      // ✅ Check if resuming an existing session
      // If concept_switched is true, we start fresh (displaying the new concept messages) rather than loading history
      let historyLoaded = false;

      // We load history if:
      // 1. The backend reports positive conversation count, OR
      // 2. We explicitly asked to resume a session (sessionIdToUse) and the concept didn't switch (backend respected it)
      // This ensures that even if backend returns count=0 along with "Session already completed", we still fetch the actual history.
      if ((response.conversation_count > 0 || (sessionIdToUse && !response.concept_switched)) && !response.concept_switched) {
        console.log('[useRevisionChat] 🔄 RESUMING SESSION - Attempting to load history');

        // Load complete history from backend
        const count = await loadChatHistory(response.session_id);
        if (count > 0) {
          historyLoaded = true;
        } else {
          console.log('[useRevisionChat] ⚠️ Resumed but history is empty. Falling back to initial response.');
        }
      }

      if (!historyLoaded) {
        console.log('[useRevisionChat] 🆕 NEW SESSION / FALLBACK - Displaying initial message');

        // New session (or fallback) - display initial message only
        // Handle different response formats robustly
        let newMessages: ChatMessage[] = [];

        const anyResponse: any = response as any;
        const payload =
          anyResponse.response ??
          anyResponse.messages ??
          anyResponse.structured_messages ??
          anyResponse.bubbles ??
          anyResponse.data;

        const ts = new Date((anyResponse.timestamp as string) || new Date());

        if (typeof payload === 'string') {
          newMessages = [{
            content: payload,
            sender: 'ai' as const,
            timestamp: ts,
            messageType: 'response',
          }];
        } else if (Array.isArray(payload)) {
          newMessages = payload.map((msg: any) => ({
            content: normalizeContentToString(
              msg.assistant_message ?? msg.content ?? msg.text ?? ''
            ),
            sender: 'ai' as const,
            timestamp: ts,
            messageType: msg.message_type ?? msg.type ?? 'response',
            section: msg.section,
            buttons: msg.buttons,
            suggestedQuestions: (msg.buttons as RevisionButton[] | undefined)?.map(b => b.text),
            images: msg.images,
          })).filter((msg, index) => {
            // Remove first message if it's just a section header (e.g. "Introduction")
            if (index === 0 && msg.messageType === 'concept_section') {
              console.log('[useRevisionChat] Removing initial concept section header:', msg.content);
              return false;
            }
            return true;
          });
        } else if (payload == null) {
          console.warn('[useRevisionChat] Missing response payload; raw object:', anyResponse);
          newMessages = [{
            content: 'The session started, but no initial messages were returned for this topic.',
            sender: 'ai',
            timestamp: ts,
            messageType: 'response',
          }];
        } else {
          console.error('[useRevisionChat] Unexpected response format:', anyResponse);
          throw new Error('Invalid response format from backend');
        }

        setMessages(newMessages);
      }

      conversationCountRef.current = response.conversation_count;
      setSessionData(response);
      setCurrentConcept(response.concept || (concept ? concept : null) || response.topic); // Fallback to topic if concept not returned
      setIsSessionComplete(response.is_session_complete);

      // ✅ Update sessionId state with the backend-assigned session ID and persist it
      setSessionId(response.session_id);

      // Use the actual concept ID from response or the one we computed
      const finalConceptId = response.concept && concepts.length > 0
        ? concepts.find(c => c.title === response.concept)?.id || conceptId
        : conceptId;

      const finalStorageKey = getSessionStorageKey(finalConceptId);

      if (finalStorageKey) {
        console.log('[useRevisionChat] Saving session ID to storage:', finalStorageKey);
        localStorage.setItem(finalStorageKey, response.session_id);
      }
      console.log('[useRevisionChat] Session established with ID:', response.session_id);

      // ✅ Initialize WebSocket with ACTUAL session_id from backend
      console.log('[useRevisionChat] Initializing WebSocket with actual session:', response.session_id);
      initializeWebSocket(response.session_id);

      // ✅ Check if we need to append completion buttons for a resumed completed session
      if (response.is_session_complete) {
        setMessages((prev) => {
          // Check if last message is already a completion message
          const lastMsg = prev[prev.length - 1];
          // If we have no messages, or the last one isn't a mastery feedback/buttons, allow adding it
          if (!lastMsg || (lastMsg.messageType !== 'mastery_buttons' && !lastMsg.content.includes('Session completed'))) {
            console.log('[useRevisionChat] Appending missing completion controls to resumed session');
            // User requested to hide explicit completion buttons
            console.log('[useRevisionChat] Session resumed as complete (controls hidden per request)');
            return prev;

          }
          return prev;
        });
      }
    } catch (error) {
      console.error('[useRevisionChat] Error starting session:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Failed to start revision session: ${errorMessage}`);
      sessionStartedRef.current = false; // Reset on error
      setIsLoadingConceptSwitch(false);
    } finally {
      setIsThinking(false);
      setIsLoadingConceptSwitch(false);
    }
  }, [topicTitle, userId, topicId, sessionId, selectedLanguage, initializeWebSocket, getSessionStorageKey]);

  // Send a user message - uses WebSocket for backend communication
  const sendMessage = useCallback(async (userMessage: string, buttonAction?: string) => {
    console.log('[useRevisionChat] sendMessage called with:', {
      userMessage,
      buttonAction,
      willSend: buttonAction || userMessage
    });

    if (!userId || !topicId) {
      toast.error('Please log in to send messages');
      return;
    }

    // Add user message to chat immediately
    const userMsg: ChatMessage = {
      content: userMessage,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);


    setIsThinking(true);
    try {
      // Initialize WebSocket if not already connected
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        if (!sessionId) {
          throw new Error('Session not initialized. Please start a revision session first.');
        }
        console.log('[useRevisionChat] Initializing WebSocket for message send with session:', sessionId);
        initializeWebSocket(sessionId);  // ✅ Use sessionId state (already set from startSession)

        // Wait for WebSocket to connect
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('WebSocket connection timeout')), 5000);

          if (wsRef.current) {
            wsRef.current.onopen = () => {
              clearTimeout(timeout);
              resolve();
            };
          }
        });
      }

      // Send message through WebSocket
      const messageToSend = buttonAction || userMessage;
      console.log('[useRevisionChat] 📨 Message details:', {
        userMessage,
        buttonAction,
        messageToSend,
        willSend: messageToSend
      });
      sendWebSocketMessage(wsRef.current, messageToSend);

      // Save user message to Supabase - HANDLED BY BACKEND
      /* await saveChatMessage(userId, topicId, false, {
        sender: 'user',
        content: userMessage,
        timestamp: new Date(),
        isHighlighted: false,
      }); */

    } catch (error) {
      console.error('[useRevisionChat] Error sending message:', error);
      toast.error('Failed to send message');
      setIsThinking(false);
    }
  }, [userId, topicId, sessionId, initializeWebSocket]);

  // Add a local user message (for voice input confirmation where backend is already notified)
  const addLocalUserMessage = useCallback(async (content: string) => {
    if (!userId || !topicId) return;

    // Add to UI
    const userMsg: ChatMessage = {
      content,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsThinking(true); // Set thinking state as backend will respond to the confirmed transcript

    try {
      // Save to DB - HANDLED BY BACKEND
      /* await saveChatMessage(userId, topicId, false, {
        sender: 'user',
        content,
        timestamp: new Date(),
        isHighlighted: false,
      }); */
    } catch (error) {
      console.error('[useRevisionChat] Failed to save local message:', error);
    }
  }, [userId, topicId]);

  // Handle button click
  const handleButtonClick = useCallback(
    (buttonText: string, buttonAction: string) => {
      console.log('[useRevisionChat] 🔘 Button clicked:', { buttonText, buttonAction });
      console.log('[useRevisionChat] 🎯 Will send action:', buttonAction);
      sendMessage(buttonText, buttonAction);
    },
    [sendMessage]
  );

  // Handle concept click
  const handleConceptClick = useCallback((conceptId: string) => {
    markConceptMutation.mutate(conceptId);
  }, [markConceptMutation]);

  // Calculate progress
  const progress = concepts.length > 0 ? concepts.filter(c => c.isReviewed).length / concepts.length : 0;

  // Set audio message handler
  const setAudioMessageHandler = useCallback((handler: ((data: any) => void) | null) => {
    audioMessageHandlerRef.current = handler;
  }, []);

  return {
    // Concept data
    concepts,
    progress,

    // Chat data
    messages,
    historicalMessages, // Old messages from Supabase (if needed)

    // Session data
    sessionId,
    sessionData,
    conversationCount: conversationCountRef.current,

    // Language support
    selectedLanguage,
    sessionLanguage,
    changeLanguage,

    // Loading states
    isLoading: isLoadingConcepts || isLoadingMessages,
    isLoadingConcepts,
    isLoadingMessages,
    isThinking,
    isLoadingConceptSwitch,
    currentConcept,
    isSessionComplete,
    setIsSessionComplete,

    // Actions
    startSession,
    sendMessage,
    addLocalUserMessage,
    handleButtonClick,
    handleConceptClick,

    // Mutation states
    isMarkingConcept: markConceptMutation.isPending,
    // isSavingMessage removed as we don't manually save anymore

    // WebSocket and audio support
    websocket: wsRef.current,
    setAudioMessageHandler,
  };
}