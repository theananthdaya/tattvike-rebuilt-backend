# Context Caching and System Instructions Implementation

## Overview
This document describes the implementation of system instructions with context caching to reduce thinking tokens and API costs for both Gemini and OpenAI providers.

## Problem Statement
Previously, system prompts were:
- Concatenated with user prompts (Gemini) - preventing automatic caching
- Sent on every request - no caching benefits
- Hardcoded in service files - difficult to maintain
- Not optimized for provider-specific caching features

## Solution: System Instructions + Context Caching

### Key Changes

1. **Separated System Instructions from User Content**
   - Gemini: Uses `system_instruction` field (separate from `contents`)
   - OpenAI: Uses `system` role message (already correct)
   - Enables automatic caching by providers

2. **Config-Based System Instructions**
   - System instructions stored in config files
   - Easy to update without code changes
   - Versioned for tracking

3. **Model-Specific Configurations**
   - Organized by model name (e.g., `gemini-2.5-flash`, `gemini-3.0-pro`)
   - Automatically selected based on model from `.env`
   - Supports different thinking config formats per model version

## Implementation Details

### 1. Config Structure

#### `src/config/llmConfig.ts` (NEW)
- Global LLM configuration shared across all functionalities
- Model-specific configs organized by model name
- Provider-specific common settings

**Model Config Examples:**
```typescript
MODEL_CONFIGS: {
  'gemini-2.5-flash': {
    thinking_config: {
      include_thoughts: true,
      thinking_budget: 256,
    },
  },
  'gemini-3.0-flash': {
    thinking_level: 'medium', // Different format for 3.0
  },
  'gemini-1.5-flash': {
    thinking_budget: 256, // Legacy format
  },
}
```

#### `src/config/aiLearningRecommendationConfig.ts` (NEW)
- Inherits from `llmConfig`
- Learning Recommendations specific settings
- System instruction for recommendations

#### `src/config/generalChatConfig.ts` (MODIFIED)
- Removed global LLM config (moved to `llmConfig.ts`)
- Added `SYSTEM_INSTRUCTIONS` with base + template functions
- Preserves exact output format

### 2. Gemini Implementation

**Before:**
```typescript
const fullPrompt = `${systemPrompt}\n\nUser: ${prompt}\n\nAssistant:`;
const requestBody = {
  contents: [{ parts: [{ text: fullPrompt }] }],
  generationConfig,
};
```

**After:**
```typescript
const requestBody = {
  system_instruction: {
    parts: [{ text: systemPrompt }]
  },
  contents: [
    {
      parts: [{ text: prompt }]
    }
  ],
  generationConfig,
};
```

**Benefits:**
- System instruction automatically cached by Gemini (90% discount)
- Clean separation of static vs dynamic content
- Reduced input tokens

### 3. Model-Specific Config Selection

```typescript
// In GeminiLLMService.ts
private getModelConfig(): any {
  return getModelConfig(this.model); // Uses this.model from .env
}

// Apply model-specific thinking config
const modelConfig = this.getModelConfig();
if (modelConfig.thinking_config) {
  // Gemini 2.5 format
  generationConfig.thinking_config = modelConfig.thinking_config;
} else if (modelConfig.thinking_level) {
  // Gemini 3.0 format
  generationConfig.thinking_level = modelConfig.thinking_level;
} else if (modelConfig.thinking_budget) {
  // Legacy format (Gemini 1.5)
  generationConfig.thinking_budget = modelConfig.thinking_budget;
}
```

### 4. System Instructions in Config

#### Learning Recommendations
```typescript
// In aiLearningRecommendationConfig.ts
SYSTEM_INSTRUCTIONS: {
  version: '1.0',
  text: `You are an AI tutor for Tattvik AI...
  [Static instructions]`,
}
```

#### General Chat
```typescript
// In generalChatConfig.ts
SYSTEM_INSTRUCTIONS: {
  version: '1.0',
  base: `You are Tattvik, a strict but helpful AI tutor.
  [Static base instructions]`,
  template: {
    studentLevel: (grade, vocab, vocabText) => `...`,
    contextInstructions: (context) => `...`,
    strictMode: (enabled, maxWords, freq) => `...`,
  }
}
```

## Expected Benefits

1. **Token Reduction**:
   - Gemini: ~90% discount on cached system instruction tokens
   - OpenAI: Automatic caching of system message (cheaper tokens)
   - Estimated: 30-50% reduction in input token costs

2. **Performance**:
   - Faster responses (less data to process)
   - Reduced reasoning overhead (stable system instructions)

3. **Maintainability**:
   - System instructions in config (easy to update)
   - Version tracking
   - Model-specific configs organized by model

4. **Flexibility**:
   - Functionality-specific configs can override global settings
   - Model-specific configs automatically selected
   - Easy to add new models or functionalities

## Files Created

1. `src/config/llmConfig.ts` - Global LLM config
2. `src/config/aiLearningRecommendationConfig.ts` - Learning Recommendations config

## Files Modified

1. `src/config/generalChatConfig.ts` - Removed global LLM config, added system instructions
2. `src/services/llm/implementations/GeminiLLMService.ts` - Use `system_instruction` field, model config lookup
3. `src/services/llm/implementations/OpenAILLMService.ts` - Updated to use `llmConfig`
4. `src/services/aiRecommendationService.ts` - Use config-based system instruction
5. `src/services/generalChatApiService.ts` - Use config-based system instruction (preserves exact output)

## Key Features

1. **No Functional Changes**: General Chat output remains identical
2. **Automatic Caching**: Relies on provider's automatic caching (no explicit cache code)
3. **Model Detection**: Uses existing `this.model` from `.env` file
4. **Config Inheritance**: Functionality configs inherit from global config
5. **Version Tracking**: System instructions have version numbers

## Testing

To verify the implementation:
1. Check that system instructions are cached (monitor API responses for cached tokens)
2. Verify General Chat output is identical to before
3. Test with different models to ensure correct config selection
4. Monitor token usage to measure cost savings

## Notes

- System instructions are automatically cached by providers (no explicit cache management needed)
- Model-specific configs are selected based on `this.model` (from `.env`)
- General Chat system prompt output is preserved exactly (only refactored, not changed)
- All configs are TypeScript-typed for type safety
