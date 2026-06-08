import { ChatMetadata } from '@/lib/types/uiModels';

/**
 * LLM Response structure
 */
export interface LLMResponse {
  content: string;
  metadata: ChatMetadata | null;
}

/**
 * JSON Schema type (simplified for our use case)
 */
export interface JSONSchema {
  type: string;
  properties?: Record<string, any>;
  items?: any;
  required?: string[];
  enum?: any[];
  additionalProperties?: boolean;
  [key: string]: any;
}

/**
 * Structured Output Options
 */
export interface StructuredOutputOptions {
  /** JSON Schema for structured output */
  responseSchema?: JSONSchema;
  /** MIME type for response (e.g., "application/json") */
  responseMimeType?: 'application/json';
  /** Thinking budget (Gemini only) - caps thinking tokens to reduce cost */
  thinkingBudget?: number;
}

/**
 * LLM Options for request
 */
export interface LLMOptions {
  maxWords?: number; // Max words in response (for strict mode)
  checkpointFrequency?: 'normal' | 'high'; // Checkpoint frequency
  strictMode?: boolean; // Whether strict mode is enabled
  gradeLevel?: string; // Student grade level
  vocabBand?: 'basic' | 'intermediate' | 'advanced'; // Maturity band
  /** Structured output options (for JSON schema-based responses) */
  structuredOutput?: StructuredOutputOptions;
}

/**
 * Interface for LLM service providers
 * Allows easy switching between different LLM providers (Gemini, OpenAI, Anthropic, etc.)
 */
export interface LLMService {
  /**
   * Generate a response from the LLM
   * @param prompt The user's message/prompt
   * @param systemPrompt The system prompt with instructions
   * @param options LLM options (strict mode, grade level, etc.)
   * @returns LLM response with content and parsed metadata
   */
  generateResponse(
    prompt: string,
    systemPrompt: string,
    options?: LLMOptions
  ): Promise<LLMResponse>;

  /**
   * Parse metadata from LLM response
   * Extracts JSON metadata from the response text
   * @param response The raw LLM response text
   * @returns Parsed metadata or null if not found
   */
  parseMetadata(response: string): ChatMetadata | null;

  /**
   * Check if the provider supports streaming responses
   * @returns True if streaming is supported
   */
  supportsStreaming(): boolean;
}


