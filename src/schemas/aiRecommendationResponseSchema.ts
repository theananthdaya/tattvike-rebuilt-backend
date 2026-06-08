/**
 * JSON Schema for AI Recommendation Response
 * 
 * This schema defines the structure for AI-generated learning recommendations.
 * Used with structured output to reduce thinking tokens and ensure consistent responses.
 * 
 * Last Updated: 2025-01-XX
 */

import { LearningRecommendation } from '@/services/recommendationService';

/**
 * JSON Schema for a single learning recommendation
 */
export const LearningRecommendationSchema: any = {
  type: 'object',
  properties: {
    id: {
      type: 'string',
      description: 'Unique identifier for the recommendation (e.g., "ai-recommendation-{timestamp}-{index}")',
    },
    title: {
      type: 'string',
      description: 'Short, actionable title for the recommendation',
      minLength: 5,
      maxLength: 100,
    },
    subject: {
      type: 'string',
      description: 'Subject name (e.g., "Mathematics", "Science")',
      minLength: 1,
      maxLength: 50,
    },
    subjectId: {
      type: 'string',
      description: 'UUID of the subject or "exam" or "general"',
    },
    priority: {
      type: 'integer',
      description: 'Priority level: 1 = highest (urgent exam prep), 5 = lowest (general study)',
      minimum: 1,
      maximum: 5,
    },
    reason: {
      type: 'string',
      description: 'Personalized explanation of why this recommendation is important',
      minLength: 10,
      maxLength: 200,
    },
    timeEstimate: {
      type: 'integer',
      description: 'Estimated time in minutes (5-180)',
      minimum: 5,
      maximum: 180,
    },
    type: {
      type: 'string',
      enum: ['revision', 'practice', 'exam-prep', 'catch-up', 'preparation', 'spaced-repetition'],
      description: 'Type of recommendation',
    },
    targetPath: {
      type: 'string',
      description: 'Navigation path (e.g., "/subjects/{subjectId}" or "/assessments/{examId}")',
      pattern: '^/',
    },
    urgency: {
      type: 'string',
      enum: ['high', 'medium', 'low'],
      description: 'Urgency level: high (exam soon), medium (important), low (general)',
    },
  },
  required: ['id', 'title', 'subject', 'subjectId', 'priority', 'reason', 'timeEstimate', 'type', 'targetPath', 'urgency'],
} as const;

/**
 * JSON Schema for the complete AI recommendation response
 */
export const AIRecommendationResponseSchema: any = {
  type: 'object',
  properties: {
    recommendations: {
      type: 'array',
      description: 'Array of exactly 5 learning recommendations',
      minItems: 5,
      maxItems: 5,
      items: LearningRecommendationSchema,
    },
    confidence: {
      type: 'number',
      description: 'Confidence score (0.0-1.0) indicating how confident the AI is in these recommendations',
      minimum: 0,
      maximum: 1,
    },
    reasoning: {
      type: 'string',
      description: 'Brief explanation of the overall recommendation strategy (optional)',
      maxLength: 300,
    },
  },
  required: ['recommendations', 'confidence'],
} as const;

/**
 * TypeScript type matching the schema (for type safety)
 */
export interface AIRecommendationResponseSchemaType {
  recommendations: LearningRecommendation[];
  confidence: number; // 0.0-1.0
  reasoning?: string;
}
