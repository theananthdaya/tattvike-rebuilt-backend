import { LLMServiceFactory } from './llm/LLMServiceFactory';
import { LearningRecommendation } from './recommendationService';
import { StudentPerformanceMetrics } from '@/lib/types/dataModels';
import { StudentLearningPatterns } from '@/lib/types/dataModels';
import { AI_LEARNING_RECOMMENDATION_CONFIG } from '@/config/aiLearningRecommendationConfig';

/**
 * Service for generating AI-powered learning recommendations using LLM
 * Uses OpenAI GPT-4o-mini or Gemini 1.5-flash based on configuration
 */

export interface StudentDataForAI {
  profile: {
    userId: string;
    grade: number;
    subjects: Array<{ id: string; name: string }>;
  };
  performance: StudentPerformanceMetrics[];
  patterns: StudentLearningPatterns | null;
  context: {
    availableTime?: number; // minutes
    energyLevel?: 'high' | 'medium' | 'low';
    daysUntilExam?: number;
    recentActivity?: string[];
  };
  examContext?: {
    examId: string;
    examName: string;
    daysRemaining: number;
    subjects: Array<{ id: string; name: string; readiness: number }>;
  };
  availableContent?: {
    subjects: Array<{
      id: string;
      name: string;
      lessons: Array<{
        id: string;
        title: string;
        order: number;
        topics: Array<{
          id: string;
          title: string;
          order: number;
          status?: string;
          plannedDate?: string | null;
        }>;
      }>;
    }>;
  };
  teachingSchedule?: {
    subjectId: string;
    topics: Array<{
      topicId: string;
      topicTitle: string;
      scheduledStartDate: string;
      scheduledEndDate: string;
    }>;
  }[];
  examTopics?: Array<{
    subjectId: string;
    subjectName: string;
    examScheduleId: string; // Exam schedule ID for navigation
    subjectExamId: string; // Subject exam ID (school_grade_exams.id) for navigation
    examDate: string; // Formatted exam date (e.g., "Jan 22, 2026")
    daysRemaining: number; // Days until this specific subject exam
    topics: Array<{
      topicId: string;
      topicTitle: string;
      status: string; // Exam topic progress status
    }>;
  }>;
}

export interface AIRecommendationResponse {
  recommendations: LearningRecommendation[];
  confidence: number; // 0.0-1.0
  reasoning?: string;
}

/**
 * Generate learning recommendations using AI (LLM) with structured output
 */
export async function generateAIRecommendations(
  studentData: StudentDataForAI
): Promise<AIRecommendationResponse> {
  try {
    // Get functionality-specific provider and model
    const provider = AI_LEARNING_RECOMMENDATION_CONFIG.PROVIDER;
    const model = AI_LEARNING_RECOMMENDATION_CONFIG.MODEL;
    const llmService = LLMServiceFactory.getService(provider, model);
    
    // Build comprehensive prompt
    const prompt = buildRecommendationPrompt(studentData);
    
    // Get system instruction from config
    const systemPrompt = AI_LEARNING_RECOMMENDATION_CONFIG.SYSTEM_INSTRUCTIONS.text;

    // Call LLM with structured output
    const response = await llmService.generateResponse(prompt, systemPrompt, {
      structuredOutput: {
        responseSchema: AI_LEARNING_RECOMMENDATION_CONFIG.STRUCTURED_OUTPUT.RESPONSE_SCHEMA,
        responseMimeType: AI_LEARNING_RECOMMENDATION_CONFIG.STRUCTURED_OUTPUT.RESPONSE_MIME_TYPE,
        // thinkingBudget will be applied from model-specific config in GeminiLLMService
      },
    });
    
    // Parse JSON response (should be valid JSON from structured output)
    const parsed = parseStructuredAIResponse(response.content);
    
    return parsed;
  } catch (error) {
    console.error('[aiRecommendationService] Error generating AI recommendations:', error);
    throw error;
  }
}

/**
 * Build comprehensive prompt for AI recommendation generation
 */
function buildRecommendationPrompt(studentData: StudentDataForAI): string {
  const { profile, performance, patterns, context, examContext, availableContent } = studentData;
  
  let prompt = `Generate personalized learning recommendations for a student.

STUDENT PROFILE:
- Grade: ${profile.grade}
- Subjects: ${profile.subjects.map(s => s.name).join(', ')}

PERFORMANCE METRICS:`;
  
  if (performance.length > 0) {
    const avgAccuracy = performance.reduce((sum, p) => sum + (p.practice_accuracy || 0), 0) / performance.length;
    const totalAttempts = performance.reduce((sum, p) => sum + (p.practice_attempts || 0), 0);
    prompt += `
- Average Practice Accuracy: ${Math.round(avgAccuracy)}%
- Total Practice Attempts: ${totalAttempts}
- Topics with Metrics: ${performance.length}`;
    
    // Add mastery breakdown
    const masteryBreakdown: Record<string, number> = {};
    performance.forEach(p => {
      if (p.mastery_level) {
        masteryBreakdown[p.mastery_level] = (masteryBreakdown[p.mastery_level] || 0) + 1;
      }
    });
    if (Object.keys(masteryBreakdown).length > 0) {
      prompt += `\n- Mastery Levels: ${JSON.stringify(masteryBreakdown)}`;
    }
  } else {
    prompt += `\n- No performance data available yet`;
  }
  
  if (patterns) {
    prompt += `\n\nLEARNING PATTERNS:
- Learning Velocity: ${patterns.learning_velocity || 0} topics/week
- Average Time per Topic: ${patterns.average_time_per_topic || 0} minutes
- Consistency Score: ${patterns.consistency_score || 0}/100
- Preferred Study Times: ${patterns.preferred_study_times?.join(', ') || 'Not analyzed'}
- Subject Preferences: ${JSON.stringify(patterns.subject_preferences || {})}`;
  }
  
  if (context.availableTime) {
    prompt += `\n\nCURRENT CONTEXT:
- Available Time: ${context.availableTime} minutes
- Energy Level: ${context.energyLevel || 'medium'}`;
  }
  
  if (examContext) {
    prompt += `\n\nUPCOMING EXAM:
- Exam: ${examContext.examName}
- Days Remaining: ${examContext.daysRemaining}
- Subject Readiness:`;
    examContext.subjects.forEach(s => {
      prompt += `\n  - ${s.name}: ${s.readiness}% ready`;
    });
  }
  
  // Add available content as structured JSON
  if (availableContent?.subjects && availableContent.subjects.length > 0) {
    prompt += `\n\nAVAILABLE CONTENT (ONLY use these IDs - do not create fake IDs):\n`;
    prompt += `This is the complete structure of available subjects, lessons, and topics. Each topic includes its status and planned date from the teaching schedule.\n\n`;
    
    const contentJson = {
      subjects: availableContent.subjects.map(subject => ({
        id: subject.id,
        title: subject.name,
        lessons: subject.lessons.map(lesson => ({
          id: lesson.id,
          title: lesson.title,
          order: lesson.order,
          topics: lesson.topics.map(topic => ({
            id: topic.id,
            title: topic.title,
            order: topic.order,
            status: topic.status || 'Not Started', // Student progress status: Not Started, Taught, Revision, Revised, Practice 1, Practiced
            plannedDate: topic.plannedDate || null, // Planned teaching date from schedule (YYYY-MM-DD format)
          })),
        })),
      })),
    };
    
    prompt += JSON.stringify(contentJson, null, 2);
    prompt += `\n\nCRITICAL: You MUST only use subjectId, lesson IDs, and topic IDs from the AVAILABLE CONTENT above.`;
    prompt += `\n- Use format: /subjects/{subjectId} for subject overview`;
    prompt += `\n- Use format: /subjects/{subjectId}/lessons/{lessonId} for a lesson`;
    prompt += `\n- Use format: /topic/{topicId} for a specific topic`;
    prompt += `\n- Use format: /topic/{topicId}/practice for practice`;
    prompt += `\n- Consider topic status when making recommendations (e.g., prioritize topics that are "Revision" or "Not Started")`;
    prompt += `\n- Consider planned dates when prioritizing (topics scheduled soon may need preparation)`;
  }
  
  // Add upcoming exam data with topics and progress
  if (examContext) {
    prompt += `\n\nUPCOMING EXAM DETAILS:\n`;
    prompt += `Exam Schedule: ${examContext.examName}\n`;
    prompt += `Overall Days Remaining: ${examContext.daysRemaining}\n`;
    
    // Add detailed subject-level exam data with topics if available
    if (studentData.examTopics && studentData.examTopics.length > 0) {
      prompt += `\n\nSUBJECT-LEVEL EXAM DETAILS (Each subject has its own exam date and topics):\n`;
      const examSubjectsJson = studentData.examTopics.map(examSubject => ({
        subjectId: examSubject.subjectId,
        subjectName: examSubject.subjectName,
        examScheduleId: examSubject.examScheduleId, // For navigation: /exam-topics/{examScheduleId}/{subjectExamId}
        subjectExamId: examSubject.subjectExamId, // For navigation: /exam-topics/{examScheduleId}/{subjectExamId}
        examDate: examSubject.examDate, // When this specific subject exam is scheduled (e.g., "Jan 22, 2026")
        daysRemaining: examSubject.daysRemaining, // Days until this specific subject exam
        topics: examSubject.topics.map(topic => ({
          topicId: topic.topicId,
          topicTitle: topic.topicTitle,
          status: topic.status, // Exam topic progress: Not Revised, Revision, Revised, Practice 1, Practiced
        })),
        totalTopics: examSubject.topics.length,
        notRevisedCount: examSubject.topics.filter(t => t.status === 'Not Revised' || t.status === 'Revision').length,
      }));
      prompt += JSON.stringify(examSubjectsJson, null, 2);
      prompt += `\n\nCRITICAL EXAM RECOMMENDATION RULES:\n`;
      prompt += `- For exam preparation recommendations, use format: /exam-topics/{examScheduleId}/{subjectExamId}\n`;
      prompt += `- Each subject exam should have its own recommendation (e.g., "Complete revision of exam topics for IB Chemistry scheduled on Jan 22")\n`;
      prompt += `- Prioritize subject exams that are scheduled soonest (lowest daysRemaining)\n`;
      prompt += `- Only recommend exam topics that are actually mapped to the exam (listed in the topics array above)\n`;
      prompt += `- Topics with status "Not Revised" or "Revision" are urgent for exam preparation\n`;
      prompt += `- For individual exam topic recommendations, use format: /topic/{topicId} (but prefer exam revision page for overall exam prep)\n`;
      prompt += `- Example recommendation: "With only 4 days until your Term 2 Exam, it's crucial to complete revision of exam topics for IB Chemistry scheduled on Jan 22 to be well prepared before the exam"\n`;
    }
  }
  
  prompt += `\n\nGenerate exactly 5 specific, actionable learning recommendations that:
1. Address the student's learning gaps
2. Consider their learning patterns and preferences
3. Prioritize urgent needs (especially exam prep if applicable)
4. Are realistic given available time and energy level
5. Provide clear, actionable next steps
6. ONLY use subjectId, lesson IDs, and topic IDs from AVAILABLE CONTENT (never create fake IDs)

IMPORTANT: You MUST generate exactly 5 recommendations. Do not return fewer than 5.`;
  
  return prompt;
}

/**
 * Parse structured AI response JSON (from structured output)
 * Structured output ensures valid JSON, so parsing is simpler
 */
function parseStructuredAIResponse(responseText: string): AIRecommendationResponse {
  try {
    // Parse JSON (should be valid from structured output)
    let parsed: any;
    
    if (typeof responseText === 'string') {
      // Try parsing as JSON string
      try {
        parsed = JSON.parse(responseText);
      } catch (e) {
        // If parsing fails, try extracting from markdown code blocks (fallback)
        const jsonMatch = responseText.match(/```json\s*([\s\S]*?)\s*```/) || responseText.match(/```\s*([\s\S]*?)\s*```/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[1].trim());
        } else {
          throw new Error('Invalid JSON response');
        }
      }
    } else {
      parsed = responseText;
    }
    
    // Validate structure
    if (!parsed.recommendations || !Array.isArray(parsed.recommendations)) {
      throw new Error('Invalid response structure: missing recommendations array');
    }
    
    if (parsed.recommendations.length !== 5) {
      console.warn(`[aiRecommendationService] Expected exactly 5 recommendations, got ${parsed.recommendations.length}`);
    }
    
    // Validate and normalize recommendations
    const recommendations: LearningRecommendation[] = parsed.recommendations.map((rec: any, index: number) => {
      // Ensure required fields (structured output should provide these, but validate anyway)
      if (!rec.id) rec.id = `ai-recommendation-${Date.now()}-${index}`;
      if (!rec.title) rec.title = 'Learning Recommendation';
      if (!rec.subject) rec.subject = 'General';
      if (!rec.subjectId) rec.subjectId = 'general';
      
      // Clamp and validate numeric fields
      rec.priority = Math.max(1, Math.min(5, rec.priority || 3));
      rec.timeEstimate = Math.max(5, Math.min(180, rec.timeEstimate || 30));
      
      // Ensure valid enum values
      const validTypes = ['revision', 'practice', 'exam-prep', 'catch-up', 'preparation', 'spaced-repetition'];
      if (!validTypes.includes(rec.type)) {
        console.warn(`[aiRecommendationService] Invalid type "${rec.type}", defaulting to "revision"`);
        rec.type = 'revision';
      }
      
      const validUrgencies = ['high', 'medium', 'low'];
      if (!validUrgencies.includes(rec.urgency)) {
        console.warn(`[aiRecommendationService] Invalid urgency "${rec.urgency}", defaulting to "medium"`);
        rec.urgency = 'medium';
      }
      
      // Ensure required string fields
      if (!rec.reason) rec.reason = 'Personalized recommendation';
      if (!rec.targetPath) rec.targetPath = '/subjects';
      
      return rec as LearningRecommendation;
    });
    
    // Validate confidence
    let confidence = parsed.confidence;
    if (typeof confidence !== 'number' || confidence < 0 || confidence > 1) {
      console.warn(`[aiRecommendationService] Invalid confidence "${confidence}", defaulting to 0.7`);
      confidence = 0.7;
    }
    confidence = Math.max(0, Math.min(1, confidence));
    
    return {
      recommendations,
      confidence,
      reasoning: parsed.reasoning || undefined,
    };
  } catch (error) {
    console.error('[aiRecommendationService] Error parsing structured AI response:', error);
    console.error('[aiRecommendationService] Response text:', responseText);
    throw new Error(`Failed to parse AI response: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Check if AI service is available
 */
export async function checkAIServiceAvailability(): Promise<boolean> {
  try {
    // Get functionality-specific provider and model
    const provider = AI_LEARNING_RECOMMENDATION_CONFIG.PROVIDER;
    const model = AI_LEARNING_RECOMMENDATION_CONFIG.MODEL;
    const llmService = LLMServiceFactory.getService(provider, model);
    // Simple check - try to generate a minimal response
    // In production, you might want a more sophisticated health check
    return true; // Assume available if service can be created
  } catch (error) {
    console.error('[aiRecommendationService] AI service not available:', error);
    return false;
  }
}
