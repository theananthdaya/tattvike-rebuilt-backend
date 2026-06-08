/**
 * AI Learning Recommendations Configuration
 * Specific to Smart Learning Recommendations functionality
 * Inherits from global LLM config and adds functionality-specific settings
 * 
 * Last Updated: 2025-01-XX
 */

import { LLM_CONFIG } from './llmConfig';

// ============================================================================
// 1. BASE CONFIG (Inherits from LLM_CONFIG)
// ============================================================================

export const AI_LEARNING_RECOMMENDATION_CONFIG = {
  // Inherit all global LLM config
  ...LLM_CONFIG,
  
  // ============================================================================
  // 2. FUNCTIONALITY-SPECIFIC PROVIDER AND MODEL
  // ============================================================================
  
  /** Provider and Model Selection (can override global defaults) */
  PROVIDER: LLM_CONFIG.DEFAULT_PROVIDER,
  MODEL: 'gemini-2.5-flash',
  
  // ============================================================================
  // 3. FUNCTIONALITY-SPECIFIC OVERRIDES
  // ============================================================================
  
  /** Generation Configuration (can override global settings) */
  GENERATION: {
    ...LLM_CONFIG.GENERATION,
    // Can override temperature, max tokens, etc. for recommendations if needed
    // Currently using global defaults
  },
  
  // ============================================================================
  // 4. SYSTEM INSTRUCTIONS
  // ============================================================================
  
  /** System Instructions for Learning Recommendations */
  SYSTEM_INSTRUCTIONS: {
    version: '1.0',
    text: `You are an AI tutor for Tattvik AI. Analyze student data and generate exactly 5 learning recommendations.

CRITICAL RULES:
- You MUST ONLY use subjectId, lesson IDs, and topic IDs provided in the AVAILABLE CONTENT section
- NEVER create or invent fake IDs, subject names, lesson names, or topic names
- If AVAILABLE CONTENT is provided, you can ONLY recommend content that exists in that list
- subjectId must match exactly from AVAILABLE CONTENT
- targetPath must use valid IDs: /subjects/{subjectId}, /subjects/{subjectId}/lessons/{lessonId}, /topic/{topicId}, or /topic/{topicId}/practice
- For topic recommendations, use the simplified format: /topic/{topicId} (not /subjects/{subjectId}/topics/{topicId})

Recommendation Rules:
- Priority: 1 = highest (urgent exam prep), 5 = lowest (general study)
- Time estimate: minutes (5-180)
- Type must be one of: revision, practice, exam-prep, catch-up, preparation, spaced-repetition
- Urgency: high (exam soon), medium (important), low (general)
- Generate exactly 5 recommendations, prioritize by urgency and impact
- Focus on actionable, specific tasks
- Consider student's learning patterns and performance
- Confidence should reflect how well the data supports the recommendations (0.0-1.0)`,
  },
  
  // ============================================================================
  // 5. STRUCTURED OUTPUT SETTINGS
  // ============================================================================
  
  /** Structured Output Configuration */
  STRUCTURED_OUTPUT: {
    /** Enable structured output (reduces thinking tokens significantly) */
    ENABLED: true,
    /** Response MIME type for structured output */
    RESPONSE_MIME_TYPE: 'application/json' as const,
    /** Response schema for structured output */
    RESPONSE_SCHEMA: null as any, // Will be imported from schemas
  },
} as const;

// Import and assign schema (must be after config definition due to circular dependency)
import { AIRecommendationResponseSchema } from '@/schemas/aiRecommendationResponseSchema';
(AI_LEARNING_RECOMMENDATION_CONFIG.STRUCTURED_OUTPUT as any).RESPONSE_SCHEMA = AIRecommendationResponseSchema;
