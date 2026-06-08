/**
 * Global LLM Configuration
 * Common settings shared across all functionalities (General Chat, Learning Recommendations, etc.)
 * 
 * Last Updated: 2025-01-XX
 */

// ============================================================================
// 1. API ENDPOINTS
// ============================================================================

export const LLM_CONFIG = {
  /** Provider-specific API endpoints */
  API_ENDPOINTS: {
    /** Gemini API Base URL */
    GEMINI: 'https://generativelanguage.googleapis.com',
    
    /** OpenAI API Base URL */
    OPENAI: 'https://api.openai.com/v1',
  },
  
  // ============================================================================
  // 2. GLOBAL DEFAULT PROVIDER AND MODEL
  // ============================================================================
  
  /** Global default provider and model (can be overridden per functionality) */
  DEFAULT_PROVIDER: 'gemini' as const,
  DEFAULT_MODELS: {
    gemini: 'gemini-2.5-flash',
    openai: 'gpt-4o-mini',
  },
  
  // ============================================================================
  // 3. COMMON GENERATION SETTINGS
  // ============================================================================
  
  /** Generation Configuration (applies to all providers) */
  GENERATION: {
    /** Temperature: Controls randomness (0.0 = deterministic, 1.0 = creative) */
    TEMPERATURE: 0.7,
    
    /** TopP: Nucleus sampling threshold (supported by both Gemini and OpenAI) */
    TOP_P: 0.95,
    
    /** Maximum output tokens (approximate) - can be overridden per functionality */
    MAX_OUTPUT_TOKENS: 2000,
  },
  
  // ============================================================================
  // 4. MODEL-SPECIFIC CONFIGURATIONS
  // ============================================================================
  
  /** Model-specific configurations organized by model name */
  MODEL_CONFIGS: {
    // Gemini 2.5 models (use thinking_config)
    'gemini-2.5-flash': {
      thinking_config: {
        include_thoughts: false,
        thinking_budget: 256,
      },
    },
    'gemini-2.5-pro': {
      thinking_config: {
        include_thoughts: false,
        thinking_budget: 256,
      },
    },
    'gemini-2.5-flash-exp': {
      thinking_config: {
        include_thoughts: false,
        thinking_budget: 256,
      },
    },
    'gemini-2.5-pro-exp': {
      thinking_config: {
        include_thoughts: true,
        thinking_budget: 256,
      },
    },
    
    // Gemini 3.0 models (use thinking_level - adjust based on actual API)
    'gemini-3.0-flash': {
      thinking_level: 'medium', // Adjust based on actual API when available
    },
    'gemini-3.0-pro': {
      thinking_level: 'medium',
    },
    
    // Gemini 1.5 models (legacy support - use thinking_budget)
    'gemini-1.5-flash': {
      thinking_budget: 256,
    },
    'gemini-1.5-pro': {
      thinking_budget: 256,
    },
    'gemini-1.5-flash-latest': {
      thinking_budget: 256,
    },
    'gemini-1.5-pro-latest': {
      thinking_budget: 256,
    },
    
    // Gemini Pro (legacy)
    'gemini-pro': {
      thinking_budget: 256,
    },
    
    // OpenAI models (no thinking config - OpenAI doesn't support it)
    'gpt-4o': {
      // OpenAI doesn't have thinking config
    },
    'gpt-4o-mini': {
      // OpenAI doesn't have thinking config
    },
    'gpt-4-turbo': {
      // OpenAI doesn't have thinking config
    },
    'gpt-4': {
      // OpenAI doesn't have thinking config
    },
    'gpt-3.5-turbo': {
      // OpenAI doesn't have thinking config
    },
  },
  
  // ============================================================================
  // 5. PROVIDER-SPECIFIC COMMON SETTINGS
  // ============================================================================
  
  /** Provider-specific common settings */
  PROVIDER_SPECIFIC: {
    /** Gemini-specific parameters */
    GEMINI: {
      /** TopK: Limits sampling to top K most likely tokens (Gemini only) */
      TOP_K: 40,
      /** API Version (v1 for stable, v1beta for beta features) */
      API_VERSION: 'v1',
    },
    
    /** OpenAI-specific parameters */
    OPENAI: {
      /** Note: OpenAI doesn't support TopK, only TopP */
      // No OpenAI-specific common generation parameters currently
    },
  },
} as const;

/**
 * Get model-specific configuration
 * @param modelName The model name (e.g., 'gemini-2.5-flash', 'gpt-4o')
 * @returns Model-specific config or empty object if not found
 */
export function getModelConfig(modelName: string): any {
  const modelKey = modelName as keyof typeof LLM_CONFIG.MODEL_CONFIGS;
  return LLM_CONFIG.MODEL_CONFIGS[modelKey] || {};
}
