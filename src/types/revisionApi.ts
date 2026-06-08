/**
 * Types for the new Revision API
 */

export interface RevisionStartRequest {
  topic: string; // Topic Title
  topic_id?: string; // Topic ID
  student_id: string;
  concept?: string; // Concept Title
  concept_id?: string; // Concept ID
  session_id: string | null;  // ✅ Can be null for new sessions
  conversation_count: number;
  restart?: boolean; // ✅ Optional restart flag
  preferred_language?: string; // Language selection: "English", "Tamil", "Hindi"
}

export interface RevisionConcept {
  concept_id: string;
  concept_title: string;
  difficulty_level?: string;
  estimated_duration?: number;
}

export interface RevisionTopicConceptsResponse {
  topic: string;
  display_name: string;
  concepts: RevisionConcept[];
}

export interface RevisionButton {
  text: string;
  action: string;
}

export interface RevisionResponseImage {
  mime_type: string;
  image_data: string;
  alt_text?: string;
  caption?: string;
}

export interface RevisionResponseMessage {
  assistant_message: string;
  message_type: 'response' | 'buttons' | 'followup' | 'concept_section' | 'transition' | 'mastery_feedback' | 'mastery_buttons';
  section?: string;  // For concept_section messages (e.g., "Concept Name", "Explanation", "Examples")
  buttons?: RevisionButton[];
  images?: RevisionResponseImage[];
}

export interface RevisionStartResponse {
  response: RevisionResponseMessage[] | string;  // Can be array or plain string
  message_format: string | null;
  topic: string;
  concept?: string; // The concept currently being revised
  session_id: string;
  conversation_count: number;
  is_session_complete: boolean;
  session_summary: string | null;
  next_suggested_action: string | null;
  sources: any[];
  current_stage: string | null;
  timestamp: string;
  progress_percentage: number | null;
  max_conversations: number | null;
  completion_threshold: number | null;
  session_stats: any | null;
  concept_switched?: boolean;
  session_language?: string; // Current session language
}

export interface RevisionContinueRequest {
  topic: string;
  student_id: string;
  session_id: string;
  user_message: string;
  conversation_count: number;
  button_action?: string;
  preferred_language?: string; // Language selection: "English", "Tamil", "Hindi"
}

/**
 * WebSocket response format
 */
export interface RevisionWebSocketResponse {
  type: 'message' | 'error' | 'complete' | 'session_complete' | 'transcription' | 'audio_status';
  content?: RevisionResponseMessage[] | string;  // Array for multiple_bubbles, string for single message (quiz) or error
  message_format?: string;  // "multiple_bubbles" or "single"
  conversation_count?: number;
  is_session_complete?: boolean;
  concept_switched?: boolean;
  current_stage?: string;  // "button_response", "quiz_question", etc.
  sources?: any[];
  // Audio-specific fields
  text?: string;  // Transcribed text
  confidence?: number;  // Transcription confidence (0-1)
  was_corrected?: boolean;  // Whether AI corrected the transcription
  editable?: boolean;  // Whether transcription is editable
  status?: string;  // Audio status: "transcribing", etc.
  message?: string;  // Status message
  concept?: string;
  session_id?: string; // ✅ Backend now returns session_id for validation
  summary?: string;
  session_language?: string; // ✅ Current session language for TTS
}
