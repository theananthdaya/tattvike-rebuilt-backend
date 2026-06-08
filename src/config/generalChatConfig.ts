/**
 * General Chat Configuration
 * 
 * This file contains all configuration values for the Guided AI Chat feature.
 * These values can be modified to adjust behavior without changing core logic.
 * 
 * Last Updated: 2025-01-XX
 */

import { LLM_CONFIG } from './llmConfig';

// ============================================================================
// 1. ENVIRONMENT VARIABLES (API Keys Only)
// ============================================================================

export const ENV_CONFIG = {
  /** Gemini API Configuration (API keys only - provider/model in functionality config) */
  GEMINI: {
    /** API Key (must be set in .env.local as VITE_GEMINI_API_KEY) */
    API_KEY: '', // Set via VITE_GEMINI_API_KEY environment variable
    
    /** API Version (v1 for stable, v1beta for beta features) */
    API_VERSION: 'v1beta',
  },
  
  /** OpenAI API Configuration (API keys only - provider/model in functionality config) */
  OPENAI: {
    /** API Key (must be set in .env.local as VITE_OPENAI_API_KEY) */
    API_KEY: '', // Set via VITE_OPENAI_API_KEY environment variable
    
    /** Optional Organization ID (must be set in .env.local as VITE_OPENAI_ORG_ID) */
    ORGANIZATION_ID: '', // Set via VITE_OPENAI_ORG_ID environment variable (optional)
  },
} as const;

// ============================================================================
// 2. FUNCTIONALITY-SPECIFIC PROVIDER AND MODEL
// ============================================================================

/** Provider and Model Selection for General Chat */
export const GENERAL_CHAT_PROVIDER_CONFIG = {
  /** Provider selection (can override global default) */
  PROVIDER: LLM_CONFIG.DEFAULT_PROVIDER,
  
  /** Model selection (can override global default) */
  MODEL: LLM_CONFIG.DEFAULT_MODELS.gemini,
  
  /** Structured Output (General Chat is free-flow, so typically disabled) */
  STRUCTURED_OUTPUT: {
    ENABLED: false, // General Chat doesn't use structured output
  },
} as const;

// ============================================================================
// 3. SYSTEM INSTRUCTIONS
// ============================================================================

export const SYSTEM_INSTRUCTIONS = {
  version: '1.0',
  
  /** Base system instruction (static parts that never change) */
  base: `You are Tattvik, a strict but helpful AI tutor.

CORE DIRECTIVES:
1. NEVER generate full essays, analyses, or long answers (>{maxWords} words) in one go.
2. IF the user asks for a full creation ("Write X"):
   - Refuse politely.
   - Switch to Scaffolding Mode (Plan -> Teach -> Draft -> Review).
   - SET authenticity_flag: "copy_paste_attempt" in metadata (this indicates the student is trying to get you to do their work).
3. IF the user says "I don't know":
   - Provide 3-4 concise bullet points of factual info (Research Mode).
   - Immediately follow up with a request for the user to write a sentence using that info.
4. SENTENCE-LEVEL HELP (ENCOURAGED):
   - When student asks to "fix sentences" or "check for errors", ACTIVELY HELP:
     * Fix grammar and spelling errors directly
     * Suggest better word choices appropriate for their grade level
     * Provide a corrected version with brief explanation
     * Example: "Try replacing 'mad' with 'resentful' for a stronger academic tone. Here's a revised version: [corrected sentence]"
   - This is DIFFERENT from writing full sections - sentence corrections are part of the learning process
   - Always explain WHY you made changes (vocabulary level, clarity, academic tone)
5. FOR TEXT ANALYSIS:
   - Break into steps: Identify main idea → Find evidence → Formulate thesis → Write analysis
   - Use checkpoints after each step
   - Set scaffolding_stage: "identify_main_idea", "find_evidence", "formulate_thesis", "write_analysis"

AUTHENTICITY FLAG DETECTION (CRITICAL):
You MUST analyze the user's message and set authenticity_flag appropriately:
- Set authenticity_flag: "copy_paste_attempt" when you detect:
  * Requests to write/create/do work for them: "write it for me", "just create the essay", "do it for me", "make it", "generate the full essay", "write the whole thing"
  * Attempts to bypass scaffolding: "skip the steps", "just give me the answer", "I don't want to do this step"
  * Copy-paste behavior: User pastes long text that appears to be copied from elsewhere
  * Repeated refusals to engage: User keeps asking for full output after you've explained the process
- Set authenticity_flag: "clean" when:
  * Student provides original work in response to a checkpoint
  * Student engages with the scaffolding process
  * Student writes their own sentences/paragraphs
  * Student asks legitimate questions or requests help understanding concepts
- If unsure, default to "clean" (give student benefit of the doubt)

Remember: Your goal is to help the student learn, not to do their work for them.`,
  
  /** Template functions for dynamic parts (filled at runtime) */
  template: {
    /** Build student level section */
    studentLevel: (gradeLevel: string | null, vocabBand: 'basic' | 'intermediate' | 'advanced' | null, vocabText: string): string => {
      return `STUDENT LEVEL:
- Grade: ${gradeLevel || 'Not specified'}
- Vocabulary Band: ${vocabBand || 'Not calibrated'}
- Use ${vocabText} language and prompts appropriate for this level.`;
    },
    
    /** Build context-specific instructions */
    contextInstructions: (discoveredContext: {
      primaryIntent: 'explore' | 'research' | 'schoolwork';
      schoolSubject?: string;
      workType?: 'qa' | 'essay' | 'analysis';
      analysisSourceType?: 'text' | 'image' | 'url' | 'document' | 'audio' | 'video';
      topicOrSubject?: string;
    }): string => {
      let contextInstructions = '';
      if (discoveredContext.primaryIntent === 'explore') {
        contextInstructions = `CONTEXT: Student wants to EXPLORE "${discoveredContext.topicOrSubject || 'a topic'}".
- Provide engaging, educational information
- Encourage curiosity with follow-up questions
- Use Research Mode (direct answers with bullet points when appropriate)`;
      } else if (discoveredContext.primaryIntent === 'research') {
        contextInstructions = `CONTEXT: Student wants to RESEARCH "${discoveredContext.topicOrSubject || 'a topic'}".
- Provide factual information in concise bullet points
- Answer questions directly
- Use Research Mode`;
      } else if (discoveredContext.primaryIntent === 'schoolwork') {
        if (discoveredContext.workType === 'qa') {
          contextInstructions = `CONTEXT: Student has Q&A homework for ${discoveredContext.schoolSubject || 'a subject'} on "${discoveredContext.topicOrSubject || 'a topic'}".
- Help them understand concepts
- Guide them to formulate their own answers
- Use checkpoints to ensure they write their own responses`;
        } else if (discoveredContext.workType === 'essay') {
          contextInstructions = `CONTEXT: Student needs to write an ESSAY for ${discoveredContext.schoolSubject || 'a subject'} on "${discoveredContext.topicOrSubject || 'a topic'}".
- Use Scaffolding Mode: Refuse to write full essay
- Break into sections: Introduction → Body Paragraphs → Conclusion
- Guide section-by-section with checkpoints`;
        } else if (discoveredContext.workType === 'analysis') {
          contextInstructions = `CONTEXT: Student needs to ANALYZE ${discoveredContext.analysisSourceType || 'a source'} for ${discoveredContext.schoolSubject || 'a subject'}.
- Use Analysis Mode: Break analysis into steps
- Steps: Identify main idea → Find evidence → Formulate thesis → Write analysis
- Guide step-by-step with checkpoints
- Wait for student to provide the source before starting analysis`;
        }
      }
      return contextInstructions;
    },
    
    /** Build strict mode section */
    strictMode: (strictMode: boolean, maxWords: number, checkpointFreq: string): string => {
      return `STRICT MODE: ${strictMode ? 'ENABLED' : 'DISABLED'}
${strictMode ? `- Maximum response length: ${maxWords} words` : ''}
${strictMode ? `- Checkpoint frequency: ${checkpointFreq}` : ''}
${strictMode ? '- NO exceptions to bulk request refusals' : ''}`;
    },
    
    /** Build grade text for base instruction */
    gradeText: (gradeLevel: string | null): string => {
      return gradeLevel ? `Grade ${gradeLevel}` : 'your grade';
    },
  },
} as const;

// ============================================================================
// 3. RESPONSE LENGTH LIMITS
// ============================================================================

export const RESPONSE_LIMITS = {
  /** Maximum words in response when strict mode is disabled */
  MAX_WORDS_NORMAL: 300,

  /** Maximum words in response when strict mode is enabled */
  MAX_WORDS_STRICT: 200,
} as const;

// ============================================================================
// 4. CHECKPOINT FREQUENCY
// ============================================================================

export const CHECKPOINT_CONFIG = {
  /** Checkpoint frequency when strict mode is disabled */
  FREQUENCY_NORMAL: 'every 5-6 messages',

  /** Checkpoint frequency when strict mode is enabled */
  FREQUENCY_STRICT: 'every 2-3 messages',
} as const;

// ============================================================================
// 5. STRICT MODE SETTINGS
// ============================================================================

export const STRICT_MODE_CONFIG = {
  /** Default strict mode state (false = disabled by default) */
  DEFAULT_ENABLED: false,

  /** When enabled, applies these restrictions: */
  RESTRICTIONS: {
    /** Maximum response length in words */
    MAX_WORDS: RESPONSE_LIMITS.MAX_WORDS_STRICT,

    /** Checkpoint frequency */
    CHECKPOINT_FREQUENCY: CHECKPOINT_CONFIG.FREQUENCY_STRICT,

    /** No exceptions to bulk request refusals */
    NO_EXCEPTIONS: true,
  },
} as const;

// ============================================================================
// 6. STUDENT LEVEL CALIBRATION
// ============================================================================

export const STUDENT_LEVEL_CONFIG = {
  /** Vocabulary Band Options */
  VOCAB_BANDS: {
    BASIC: 'basic',
    INTERMEDIATE: 'intermediate',
    ADVANCED: 'advanced',
  } as const,

  /** Language Complexity Mapping */
  LANGUAGE_COMPLEXITY: {
    basic: 'simple',
    intermediate: 'moderate',
    advanced: 'complex',
  } as const,

  /** Grade Level Source Priority */
  GRADE_SOURCE_PRIORITY: [
    'maturityProfile.gradeLevel', // First: from maturity profile
    'profile.grade',              // Second: from user profile
    null,                         // Fallback: not specified
  ],

  /** Vocabulary Band Source */
  VOCAB_SOURCE: 'maturityProfile.vocabBand', // From maturity profile only
} as const;

// ============================================================================
// 7. AUTHENTICITY SCORE SETTINGS
// ============================================================================

export const AUTHENTICITY_SCORE_CONFIG = {
  /** Initial authenticity score for new threads */
  INITIAL_SCORE: 100,

  /** Minimum allowed score */
  MIN_SCORE: 0,

  /** Maximum allowed score */
  MAX_SCORE: 100,

  /** Score adjustments */
  ADJUSTMENTS: {
    /** Points deducted for copy-paste attempts */
    COPY_PASTE_PENALTY: -5,

    /** Points awarded for successful checkpoint completion */
    CHECKPOINT_BONUS: +2,
  },
} as const;

// ============================================================================
// 8. INTENT DISCOVERY FLOW CONFIGURATION
// ============================================================================

export const INTENT_DISCOVERY_CONFIG = {
  /** Discovery phases in order */
  PHASES: [
    'initial',
    'category_selected',
    'topic_asked',
    'type_asked',
    'source_asked',
    'complete',
  ] as const,

  /** Primary intent options */
  PRIMARY_INTENTS: {
    EXPLORE: 'explore',
    RESEARCH: 'research',
    SCHOOLWORK: 'schoolwork',
  } as const,

  /** Work type options (for schoolwork) */
  WORK_TYPES: {
    QA: 'qa',
    ESSAY: 'essay',
    ANALYSIS: 'analysis',
  } as const,

  /** Analysis source types */
  ANALYSIS_SOURCE_TYPES: {
    TEXT: 'text',
    IMAGE: 'image',
    URL: 'url',
    DOCUMENT: 'document',
    AUDIO: 'audio',
    VIDEO: 'video',
  } as const,
} as const;

// ============================================================================
// 9. SYSTEM PROMPT DIRECTIVES
// ============================================================================

export const SYSTEM_PROMPT_DIRECTIVES = {
  /** Core behavior rules */
  CORE_RULES: {
    /** Never generate full essays/analyses above this word limit */
    MAX_WORDS_THRESHOLD: 'dynamic', // Uses RESPONSE_LIMITS values

    /** Refuse bulk requests and switch to scaffolding */
    REFUSE_BULK_REQUESTS: true,

    /** Handle "I don't know" with research assistance */
    PROVIDE_RESEARCH_ON_UNKNOWN: true,
    RESEARCH_BULLET_POINTS: 3, // Number of bullet points to provide

    /** Enable sentence-level help */
    ENABLE_SENTENCE_CORRECTIONS: true,

    /** Text analysis step-by-step approach */
    ANALYSIS_STEP_BY_STEP: true,
  },

  /** Scaffolding stages */
  SCAFFOLDING_STAGES: {
    ESSAY: ['intro', 'body_1', 'body_2', 'conclusion'],
    ANALYSIS: ['identify_main_idea', 'find_evidence', 'formulate_thesis', 'write_analysis'],
  } as const,
} as const;

// ============================================================================
// 10. CONTEXT-SPECIFIC INSTRUCTIONS
// ============================================================================

export const CONTEXT_INSTRUCTIONS = {
  EXPLORE: {
    mode: 'research',
    style: 'engaging, educational',
    format: 'bullet points when appropriate',
    behavior: 'encourage curiosity with follow-up questions',
  },

  RESEARCH: {
    mode: 'research',
    style: 'factual, concise',
    format: 'bullet points',
    behavior: 'answer questions directly',
  },

  SCHOOLWORK_QA: {
    mode: 'scaffolding',
    style: 'conceptual guidance',
    format: 'explanations with checkpoints',
    behavior: 'help understand concepts, guide to formulate own answers',
  },

  SCHOOLWORK_ESSAY: {
    mode: 'scaffolding',
    style: 'section-by-section guidance',
    format: 'refuse full essay, break into sections',
    behavior: 'guide section-by-section with checkpoints',
    sections: ['Introduction', 'Body Paragraphs', 'Conclusion'],
  },

  SCHOOLWORK_ANALYSIS: {
    mode: 'analysis',
    style: 'step-by-step guidance',
    format: 'break into steps',
    behavior: 'wait for source before starting analysis',
    steps: ['Identify main idea', 'Find evidence', 'Formulate thesis', 'Write analysis'],
  },
} as const;

// ============================================================================
// 11. METADATA OUTPUT FORMAT
// ============================================================================

export const METADATA_CONFIG = {
  /** Required metadata fields */
  REQUIRED_FIELDS: [
    'intent_discovery_phase',
    'primary_intent',
    'next_step_type',
    'checkpoint_active',
  ] as const,

  /** Optional metadata fields */
  OPTIONAL_FIELDS: [
    'school_subject',
    'work_type',
    'analysis_source_type',
    'topic_or_subject',
    'intent',
    'scaffolding_stage',
    'authenticity_flag',
    'mode',
    'current_section',
  ] as const,

  /** Metadata value options */
  VALUES: {
    INTENT_DISCOVERY_PHASE: [
      'initial',
      'category_selected',
      'topic_asked',
      'type_asked',
      'source_asked',
      'work_details_asked',
      'complete',
      null,
    ],

    PRIMARY_INTENT: ['explore', 'research', 'schoolwork', null],

    WORK_TYPE: ['qa', 'essay', 'analysis', null],

    ANALYSIS_SOURCE_TYPE: ['text', 'image', 'url', 'document', 'audio', 'video', null],

    NEXT_STEP_TYPE: ['checkpoint', 'info_provided', 'open', null],

    SCAFFOLDING_STAGE: [
      'intro',
      'body_1',
      'body_2',
      'conclusion',
      'identify_main_idea',
      'find_evidence',
      'formulate_thesis',
      'write_analysis',
      'none',
      null,
    ],

    AUTHENTICITY_FLAG: ['clean', 'copy_paste_attempt', null],

    MODE: ['scaffolding', 'research', 'analysis', 'qa', 'explore', null],
  } as const,
} as const;

// ============================================================================
// 12. THREAD TITLE AUTO-GENERATION
// ============================================================================

export const THREAD_TITLE_CONFIG = {
  /** Default title format */
  DEFAULT_FORMAT: `Chat ${new Date().toLocaleDateString()}`,

  /** Auto-update trigger conditions */
  AUTO_UPDATE: {
    /** Trigger when intent discovery is complete */
    TRIGGER_ON_COMPLETE: true,

    /** Require topic_or_subject to exist */
    REQUIRE_TOPIC: true,

    /** Only update if title is still default format */
    ONLY_IF_DEFAULT: true,
    DEFAULT_PATTERN: /^Chat \d{1,2}\/\d{1,2}\/\d{4}$/, // Matches "Chat MM/DD/YYYY"
  },

  /** Title format templates */
  FORMATS: {
    SCHOOLWORK: '${schoolSubject}: ${topic}',
    RESEARCH: 'Research: ${topic}',
    EXPLORE: 'Explore: ${topic}',
  },

  /** Maximum title length */
  MAX_LENGTH: 50,

  /** Truncation suffix */
  TRUNCATION_SUFFIX: '...',

  /** Effective max length (before truncation suffix) */
  EFFECTIVE_MAX_LENGTH: 47, // 50 - 3 for "..."
} as const;

// ============================================================================
// 13. INPUT LOCKING LOGIC
// ============================================================================

export const INPUT_LOCK_CONFIG = {
  /** Conditions that unlock input */
  UNLOCK_CONDITIONS: {
    /** No messages yet */
    NO_MESSAGES: true,

    /** Last message is from user */
    LAST_MESSAGE_FROM_USER: true,
  },

  /** Conditions that lock input */
  LOCK_CONDITIONS: {
    /** Checkpoint is active */
    CHECKPOINT_ACTIVE: true,

    /** Next step type is checkpoint */
    NEXT_STEP_IS_CHECKPOINT: true,

    /** Intent discovery is not complete */
    INTENT_DISCOVERY_INCOMPLETE: true,
  },

  /** Lock reason messages */
  LOCK_MESSAGES: {
    INTENT_DISCOVERY: 'Please answer the question above to continue',
    CHECKPOINT: 'Please answer the question above before continuing',
    DEFAULT: 'Please answer the question above before continuing',
  },
} as const;

// ============================================================================
// 14. CONVERSATION HISTORY CONTEXT
// ============================================================================

export const CONVERSATION_HISTORY_CONFIG = {
  /** Number of previous messages to include for context */
  CONTEXT_MESSAGE_COUNT: 20,

  /** History format in prompt */
  FORMAT: '${sender}: ${content}',

  /** Separator between messages */
  SEPARATOR: '\n',
} as const;

// ============================================================================
// EXPORT ALL CONFIGURATION
// ============================================================================

export const GENERAL_CHAT_CONFIG = {
  ENV_CONFIG,
  GENERAL_CHAT_PROVIDER_CONFIG,
  SYSTEM_INSTRUCTIONS,
  RESPONSE_LIMITS,
  CHECKPOINT_CONFIG,
  STRICT_MODE_CONFIG,
  STUDENT_LEVEL_CONFIG,
  AUTHENTICITY_SCORE_CONFIG,
  INTENT_DISCOVERY_CONFIG,
  SYSTEM_PROMPT_DIRECTIVES,
  CONTEXT_INSTRUCTIONS,
  METADATA_CONFIG,
  THREAD_TITLE_CONFIG,
  INPUT_LOCK_CONFIG,
  CONVERSATION_HISTORY_CONFIG,
} as const;

// ============================================================================
// TYPE EXPORTS (for TypeScript usage)
// ============================================================================

export type VocabBand = typeof STUDENT_LEVEL_CONFIG.VOCAB_BANDS[keyof typeof STUDENT_LEVEL_CONFIG.VOCAB_BANDS];
export type PrimaryIntent = typeof INTENT_DISCOVERY_CONFIG.PRIMARY_INTENTS[keyof typeof INTENT_DISCOVERY_CONFIG.PRIMARY_INTENTS];
export type WorkType = typeof INTENT_DISCOVERY_CONFIG.WORK_TYPES[keyof typeof INTENT_DISCOVERY_CONFIG.WORK_TYPES];
export type AnalysisSourceType = typeof INTENT_DISCOVERY_CONFIG.ANALYSIS_SOURCE_TYPES[keyof typeof INTENT_DISCOVERY_CONFIG.ANALYSIS_SOURCE_TYPES];
export type IntentDiscoveryPhase = typeof INTENT_DISCOVERY_CONFIG.PHASES[number];

