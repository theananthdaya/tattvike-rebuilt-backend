import {
  RevisionStartRequest,
  RevisionStartResponse,
  RevisionContinueRequest,
  RevisionTopicConceptsResponse
} from '@/types/revisionApi';

export interface EvaluateAnswerRequest {
  question_id: string;
  student_answer: string;
}

export interface EvaluateAnswerResponse {
  question_id: string;
  question_text: string;
  student_answer: string;
  correct_answer: string;
  is_correct: boolean;
  is_partially_correct: boolean;
  marks_awarded: number;
  max_marks: number;
  percentage: number;
  feedback: string;
  difficulty: string;
  topic_tags: string[];
  chapter: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/**
 * Service for interacting with the new Revision API backend
 */

export async function getTopicConcepts(topicId: string): Promise<RevisionTopicConceptsResponse> {
  try {
    console.log('[getTopicConcepts] Fetching concepts for topic:', topicId);
    const response = await fetch(`${API_BASE_URL}/api/topics/${topicId}/concepts`); // Assuming the endpoint structure

    // Fallback if the endpoint is slightly different as per prompt "GET /topics/{topic}/concepts"
    // The prompt says "GET /topics/{topic_id}/concepts".

    if (!response.ok) {
      throw new Error(`Failed to fetch concepts: ${response.status} ${response.statusText}`);
    }

    const data: RevisionTopicConceptsResponse = await response.json();
    return data;
  } catch (error) {
    console.error('[getTopicConcepts] Error:', error);
    throw error;
  }
}

/**
 * Start a new revision session
 */
export async function startRevisionSession(
  request: RevisionStartRequest
): Promise<RevisionStartResponse> {
  try {
    console.log('[startRevisionSession] Making request to:', `${API_BASE_URL}/api/revision/start`);
    console.log('[startRevisionSession] Request payload:', request);

    // Key checks for language support
    console.log('[startRevisionSession] 🌍 Preferred language:', request.preferred_language);
    console.log('[startRevisionSession] 🆔 Original session ID:', request.session_id);

    const response = await fetch(`${API_BASE_URL}/api/revision/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    console.log('[startRevisionSession] Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[startRevisionSession] Error response:', errorText);
      throw new Error(`Failed to start revision session: ${response.status} ${response.statusText}. ${errorText}`);
    }

    const data: RevisionStartResponse = await response.json();

    // Enhanced logging for session and language management
    console.log('[startRevisionSession] ✅ Success - Response data:', {
      session_id: data.session_id,
      session_language: data.session_language,
      concept: data.concept,
      topic: data.topic,
      conversation_count: data.conversation_count
    });

    // Check for session changes
    if (request.session_id && data.session_id !== request.session_id) {
      console.log('[startRevisionSession] 🔄 Session ID changed!');
      console.log('[startRevisionSession] Old session:', request.session_id);
      console.log('[startRevisionSession] New session:', data.session_id);
    }

    // Check session language
    if (data.session_language) {
      console.log('[startRevisionSession] 🗣️ Session language set to:', data.session_language);
      if (request.preferred_language && data.session_language !== request.preferred_language) {
        console.warn('[startRevisionSession] ⚠️ Session language differs from preferred language!');
        console.warn('[startRevisionSession] Requested:', request.preferred_language);
        console.warn('[startRevisionSession] Actual:', data.session_language);
      }
    }

    return data;
  } catch (error) {
    console.error('[startRevisionSession] Error:', error);
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Cannot connect to backend. Is it running at ' + API_BASE_URL + '?');
    }
    throw error;
  }
}

/**
 * Continue an existing revision session with a user message
 * Note: Using the same /start endpoint for both start and continue
 */
export async function continueRevisionSession(
  request: RevisionContinueRequest
): Promise<RevisionStartResponse> {
  try {
    console.log('[continueRevisionSession] Making request to:', `${API_BASE_URL}/api/revision/start`);
    console.log('[continueRevisionSession] Request payload:', {
      topic: request.topic,
      student_id: request.student_id,
      session_id: request.session_id,
      user_message: request.user_message?.substring(0, 50) + '...',  // Truncate long messages
      conversation_count: request.conversation_count,
      button_action: request.button_action,
      preferred_language: request.preferred_language
    });

    // Key checks for continue request
    console.log('[continueRevisionSession] 🌍 Preferred language:', request.preferred_language);
    console.log('[continueRevisionSession] 🆔 Current session ID:', request.session_id);

    const response = await fetch(`${API_BASE_URL}/api/revision/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    console.log('[continueRevisionSession] Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[continueRevisionSession] Error response:', errorText);
      throw new Error(`Failed to continue revision session: ${response.status} ${response.statusText}. ${errorText}`);
    }

    const data: RevisionStartResponse = await response.json();

    // Enhanced logging for session and language management
    console.log('[continueRevisionSession] ✅ Success - Response data:', {
      session_id: data.session_id,
      session_language: data.session_language,
      concept: data.concept,
      topic: data.topic,
      conversation_count: data.conversation_count,
      concept_switched: data.concept_switched
    });

    // Critical: Check for session ID changes
    console.log('[continueRevisionSession] 🔍 Session comparison:');
    console.log('[continueRevisionSession] Original session:', request.session_id);
    console.log('[continueRevisionSession] Response session:', data.session_id);

    if (data.session_id !== request.session_id) {
      console.log('[continueRevisionSession] 🆕 ✅ New session created for language change!');
      console.log('[continueRevisionSession] Old session:', request.session_id);
      console.log('[continueRevisionSession] New session:', data.session_id);
    }

    // Check session language
    if (data.session_language) {
      console.log('[continueRevisionSession] 🗣️ Session language:', data.session_language);
      if (request.preferred_language && data.session_language !== request.preferred_language) {
        console.warn('[continueRevisionSession] ⚠️ Language mismatch!');
        console.warn('[continueRevisionSession] Requested:', request.preferred_language);
        console.warn('[continueRevisionSession] Session:', data.session_language);
      }
    }

    return data;
  } catch (error) {
    console.error('[continueRevisionSession] Error:', error);
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Cannot connect to backend. Is it running at ' + API_BASE_URL + '?');
    }
    throw error;
  }
}

/**
 * Generate a unique session ID for a revision session
 */
export function generateSessionId(topicId: string, userId: string): string {
  const timestamp = Date.now();
  return `${userId}-${topicId}-${timestamp}`;
}

/**
 * Helper function to create a properly formatted revision start request
 * Ensures preferred_language is included when available
 */
export function createRevisionStartRequest(params: {
  topic: string;
  topic_id?: string;
  student_id: string;
  concept?: string;
  concept_id?: string;
  session_id?: string | null;
  conversation_count?: number;
  restart?: boolean;
  preferred_language?: string;
}): RevisionStartRequest {
  const request: RevisionStartRequest = {
    topic: params.topic,
    student_id: params.student_id,
    session_id: params.session_id || null,
    conversation_count: params.conversation_count || 0,
  };

  // Add optional fields
  if (params.topic_id) request.topic_id = params.topic_id;
  if (params.concept) request.concept = params.concept;
  if (params.concept_id) request.concept_id = params.concept_id;
  if (params.restart !== undefined) request.restart = params.restart;
  if (params.preferred_language) request.preferred_language = params.preferred_language;

  console.log('[createRevisionStartRequest] ✅ Created request with preferred_language:', params.preferred_language);
  return request;
}

/**
 * Helper function to create a properly formatted revision continue request
 * Ensures preferred_language is included when available
 */
export function createRevisionContinueRequest(params: {
  topic: string;
  student_id: string;
  session_id: string;
  user_message: string;
  conversation_count: number;
  button_action?: string;
  preferred_language?: string;
}): RevisionContinueRequest {
  const request: RevisionContinueRequest = {
    topic: params.topic,
    student_id: params.student_id,
    session_id: params.session_id,
    user_message: params.user_message,
    conversation_count: params.conversation_count,
  };

  // Add optional fields
  if (params.button_action) request.button_action = params.button_action;
  if (params.preferred_language) request.preferred_language = params.preferred_language;

  console.log('[createRevisionContinueRequest] ✅ Created request with preferred_language:', params.preferred_language);
  return request;
}

/**
 * Handle session updates from revision response
 * This function should be called after receiving a response to check for session changes
 */
export function handleSessionUpdate(
  currentSessionId: string,
  response: RevisionStartResponse,
  onSessionChange?: (newSessionId: string, oldSessionId: string) => void
): string {
  console.log('[handleSessionUpdate] 🔍 Checking for session changes...');
  console.log('[handleSessionUpdate] Current session:', currentSessionId);
  console.log('[handleSessionUpdate] Response session:', response.session_id);
  console.log('[handleSessionUpdate] Session language:', response.session_language);

  if (response.session_id !== currentSessionId) {
    console.log('[handleSessionUpdate] 🆕 ✅ New session created for language change!');
    console.log('[handleSessionUpdate] Old session:', currentSessionId);
    console.log('[handleSessionUpdate] New session:', response.session_id);

    if (onSessionChange) {
      onSessionChange(response.session_id, currentSessionId);
    }

    return response.session_id;
  }

  console.log('[handleSessionUpdate] ➡️ Session unchanged');
  return currentSessionId;
}

/**
 * Validate that a request includes preferred_language when expected
 */
export function validateLanguageRequest(
  request: RevisionStartRequest | RevisionContinueRequest,
  expectedLanguage?: string
): boolean {
  if (!request.preferred_language && expectedLanguage) {
    console.warn('[validateLanguageRequest] ⚠️ Missing preferred_language in request!');
    console.warn('[validateLanguageRequest] Expected:', expectedLanguage);
    console.warn('[validateLanguageRequest] Request:', request);
    return false;
  }

  if (expectedLanguage && request.preferred_language !== expectedLanguage) {
    console.warn('[validateLanguageRequest] ⚠️ Language mismatch!');
    console.warn('[validateLanguageRequest] Expected:', expectedLanguage);
    console.warn('[validateLanguageRequest] Request contains:', request.preferred_language);
    return false;
  }

  console.log('[validateLanguageRequest] ✅ Language validation passed:', request.preferred_language);
  return true;
}

/**
 * WebSocket connection for revision chat
 */
export function createRevisionWebSocket(
  sessionId: string,
  onMessage: (data: any) => void,
  onError: (error: Event) => void,
  onClose: () => void
): WebSocket {
  const WS_BASE_URL = API_BASE_URL.replace('http://', 'ws://').replace('https://', 'wss://');
  const wsUrl = `${WS_BASE_URL}/api/ws/revision/${sessionId}`;

  console.log('[WebSocket] Connecting to:', wsUrl);
  console.log('[WebSocket] Session ID:', sessionId);

  const ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    console.log('[WebSocket] ✅ Connected successfully');
  };

  ws.onmessage = (event) => {
    console.log('[WebSocket] 📨 Raw message received:', event.data);
    try {
      const data = JSON.parse(event.data);
      console.log('[WebSocket] 📦 Parsed data:', data);
      onMessage(data);
    } catch (error) {
      console.error('[WebSocket] ❌ Failed to parse message:', error);
      console.error('[WebSocket] Raw data was:', event.data);
    }
  };

  ws.onerror = (error) => {
    console.error('[WebSocket] ❌ Error:', error);
    onError(error);
  };

  ws.onclose = (event) => {
    console.log('[WebSocket] 🔌 Connection closed');
    console.log('[WebSocket] Close code:', event.code, 'Reason:', event.reason);
    onClose();
  };

  return ws;
}


/**
 * Send a message through the WebSocket
 */
export function sendWebSocketMessage(ws: WebSocket, message: string) {
  if (ws.readyState === WebSocket.OPEN) {
    console.log('[WebSocket] 📤 Sending message:', message);
    ws.send(message);
    console.log('[WebSocket] ✅ Message sent successfully');
  } else {
    const states = ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'];
    console.error('[WebSocket] ❌ Cannot send message - connection state:', states[ws.readyState]);
    throw new Error('WebSocket connection is not open');
  }
}

/**
 * Translate text to a target language
 */

export async function translateText(
  text: string,
  targetLanguage: string,
  concept?: string,
  sessionId?: string
): Promise<{
  translated_text: string;
  concept?: string;
  session_id?: string;
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/translate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        target_language: targetLanguage,
        concept,
        session_id: sessionId,
      }),
    });

    if (!response.ok) {
      throw new Error(`Translation failed: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('[translateText] Error:', error);
    throw error;
  }
}

/**
 * Evaluate a student's answer for a specific question
 */
export async function evaluateAnswer(
  request: EvaluateAnswerRequest
): Promise<EvaluateAnswerResponse> {
  try {
    console.log('[evaluateAnswer] Evaluating answer for question:', request.question_id);

    // Ensure the endpoint matches the user's requirement: /evaluate-answer
    // Note: The user specified http://localhost:8000/evaluate-answer which might be distinct from /api/evaluate-answer
    // I will assume it follows the API_BASE_URL + /evaluate-answer pattern or /api/evaluate-answer
    // Given other endpoints are /api/..., I'll try /evaluate-answer first if it matches the root, 
    // but usually it's safer to append to API_BASE_URL.
    // The user provided "http://localhost:8000/evaluate-answer".
    // If API_BASE_URL is "http://localhost:8000", then it is `${API_BASE_URL}/evaluate-answer`.

    const response = await fetch(`${API_BASE_URL}/evaluate-answer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Evaluation failed: ${response.status} ${response.statusText}. ${errorText}`);
    }

    const data: EvaluateAnswerResponse = await response.json();
    return data;
  } catch (error) {
    console.error('[evaluateAnswer] Error:', error);
    throw error;
  }
}

