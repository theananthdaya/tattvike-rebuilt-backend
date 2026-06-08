import { LLMService, LLMResponse, LLMOptions } from '../interfaces/LLMService';
import { ChatMetadata } from '@/lib/types/uiModels';
import { ENV_CONFIG } from '@/config/generalChatConfig';
import { LLM_CONFIG, getModelConfig } from '@/config/llmConfig';

/**
 * Gemini LLM Service Implementation
 * Uses Google's Gemini API for chat responses
 */
export class GeminiLLMService implements LLMService {
  private apiKey: string;
  private apiUrl: string;
  private model: string;
  private apiVersion: string;

  constructor(model?: string) {
    // Get API key from environment (overrides config default)
    this.apiKey = import.meta.env.VITE_GEMINI_API_KEY || ENV_CONFIG.GEMINI.API_KEY;
    // Get model from parameter, environment, or use config default
    this.model = model || import.meta.env.VITE_GEMINI_MODEL || LLM_CONFIG.DEFAULT_MODELS.gemini;
    // Get API version from environment or use config default
    this.apiVersion = ENV_CONFIG.GEMINI.API_VERSION;
    // Build API URL from config endpoint
    this.apiUrl = `${LLM_CONFIG.API_ENDPOINTS.GEMINI}/${this.apiVersion}/models/${this.model}:generateContent`;
    
    if (!this.apiKey) {
      console.warn('[GeminiLLMService] VITE_GEMINI_API_KEY not found in environment variables');
    }
    
    console.log(`[GeminiLLMService] Using model: ${this.model} with API version: ${this.apiVersion}`);
  }

  /**
   * Get model-specific configuration
   */
  private getModelConfig(): any {
    return getModelConfig(this.model);
  }

  /**
   * Generate a response from Gemini API
   */
  async generateResponse(
    prompt: string,
    systemPrompt: string,
    options?: LLMOptions
  ): Promise<LLMResponse> {
    try {
      if (!this.apiKey) {
        throw new Error('Gemini API key not configured');
      }

      // Build request payload using configuration values
      const generationConfig: any = {
        temperature: LLM_CONFIG.GENERATION.TEMPERATURE,
        topK: LLM_CONFIG.PROVIDER_SPECIFIC.GEMINI.TOP_K,
        topP: LLM_CONFIG.GENERATION.TOP_P,
        maxOutputTokens: LLM_CONFIG.GENERATION.MAX_OUTPUT_TOKENS,
      };

      // Add structured output if requested
      if (options?.structuredOutput?.responseSchema) {
        generationConfig.responseMimeType = options.structuredOutput.responseMimeType || 'application/json';
        generationConfig.responseSchema = options.structuredOutput.responseSchema;
        
        // Get model-specific config for thinking settings
        const modelConfig = this.getModelConfig();
        
        // Apply model-specific thinking config
        if (modelConfig.thinking_config) {
          // Gemini 2.5 format: thinking_config with include_thoughts and thinking_budget
          generationConfig.thinking_config = {
            ...modelConfig.thinking_config,
            // Override thinking_budget if specified in options
            thinking_budget: options.structuredOutput.thinkingBudget ?? modelConfig.thinking_config.thinking_budget,
          };
        } else if (modelConfig.thinking_level) {
          // Gemini 3.0 format: thinking_level
          generationConfig.thinking_level = modelConfig.thinking_level;
        } else if (modelConfig.thinking_budget !== undefined) {
          // Legacy format: thinking_budget (Gemini 1.5)
          generationConfig.thinking_budget = options.structuredOutput.thinkingBudget ?? modelConfig.thinking_budget;
        } else if (options.structuredOutput.thinkingBudget !== undefined) {
          // Fallback to options if no model config
          generationConfig.thinking_budget = options.structuredOutput.thinkingBudget;
        }
      }

      // Use system_instruction field (separate from contents) for automatic caching
      const requestBody: any = {
        system_instruction: {
          parts: [
            {
              text: systemPrompt
            }
          ]
        },
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig,
      };
      
      const requestBodyString = JSON.stringify(requestBody);
      
      // Make API call
      const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: requestBodyString,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Gemini API error: ${response.statusText} - ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      
      // Handle structured output (JSON response)
      if (options?.structuredOutput?.responseSchema) {
        // For structured output, the response is directly JSON
        const jsonContent = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        
        if (!jsonContent) {
          throw new Error('No content in Gemini API response');
        }

        // Parse JSON directly (no need to extract from markdown)
        let parsedContent: any;
        try {
          parsedContent = typeof jsonContent === 'string' ? JSON.parse(jsonContent) : jsonContent;
        } catch (e) {
          // If parsing fails, try extracting from markdown code blocks
          const jsonMatch = jsonContent.match(/```json\s*([\s\S]*?)\s*```/) || jsonContent.match(/```\s*([\s\S]*?)\s*```/);
          if (jsonMatch) {
            parsedContent = JSON.parse(jsonMatch[1].trim());
          } else {
            throw new Error('Failed to parse structured JSON response');
          }
        }

        return {
          content: JSON.stringify(parsedContent), // Return as JSON string for consistency
          metadata: null, // Structured output doesn't include metadata
        };
      }
      
      // Handle regular text response
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      
      if (!content) {
        throw new Error('No content in Gemini API response');
      }

      // Parse metadata from response
      const metadata = this.parseMetadata(content);

      // Extract just the content (remove metadata if embedded)
      const cleanContent = this.extractContent(content);

      return {
        content: cleanContent,
        metadata,
      };
    } catch (error) {
      console.error('[GeminiLLMService] Error generating response:', error);
      throw error;
    }
  }

  /**
   * Parse metadata from LLM response
   * Looks for JSON metadata block in the response
   */
  parseMetadata(response: string): ChatMetadata | null {
    try {
      // Look for metadata block in format: **Metadata:** ```json {...} ```
      const metadataMatch = response.match(/\*\*Metadata:\*\*\s*```json\s*([\s\S]*?)\s*```/);
      if (metadataMatch && metadataMatch[1]) {
        const metadataJson = JSON.parse(metadataMatch[1].trim());
        return metadataJson as ChatMetadata;
      }

      // Alternative: Look for JSON at the end of response
      const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch && jsonMatch[1]) {
        try {
          const metadataJson = JSON.parse(jsonMatch[1].trim());
          return metadataJson as ChatMetadata;
        } catch (e) {
          // Not valid JSON, continue
        }
      }

      return null;
    } catch (error) {
      console.error('[GeminiLLMService] Error parsing metadata:', error);
      return null;
    }
  }

  /**
   * Extract clean content from response (remove metadata blocks)
   */
  private extractContent(response: string): string {
    let content = response;
    
    // Remove metadata blocks - try multiple patterns to catch variations
    // Pattern 1: **Metadata:** ```json {...} ```
    content = content.replace(/\*\*Metadata:\*\*\s*```json\s*[\s\S]*?\s*```/gi, '');
    // Pattern 2: **Metadata:** followed by JSON block (flexible spacing)
    content = content.replace(/\*\*Metadata:\*\*\s*```\s*json\s*[\s\S]*?\s*```/gi, '');
    // Pattern 3: Metadata: (without **) followed by JSON
    content = content.replace(/Metadata:\s*```json\s*[\s\S]*?\s*```/gi, '');
    // Pattern 4: Any standalone ```json blocks (fallback)
    content = content.replace(/```json\s*[\s\S]*?\s*```/g, '');
    // Pattern 5: Any ``` blocks that might contain JSON
    // But be careful - only remove if it looks like metadata (contains common metadata keys)
    const jsonBlockPattern = /```[\s\S]*?```/g;
    content = content.replace(jsonBlockPattern, (match) => {
      // Only remove if it contains metadata-like keys
      if (match.match(/intent|authenticity|scaffolding|checkpoint|mode/i)) {
        return '';
      }
      return match;
    });
    // Pattern 6: Handle incomplete/truncated JSON blocks (match to end of string)
    content = content.replace(/\*\*Metadata:\*\*\s*```json\s*[\s\S]*$/gi, '');
    content = content.replace(/\*\*Metadata:\*\*\s*```\s*json\s*[\s\S]*$/gi, '');
    content = content.replace(/Metadata:\s*```json\s*[\s\S]*$/gi, '');
    content = content.replace(/```json\s*[\s\S]*$/g, '');
    // Pattern 7: Catch-all for incomplete metadata blocks
    content = content.replace(/\*\*Metadata:\*\*\s*[\s\S]*$/gi, '');
    
    // Remove **Content:** prefix if present (case insensitive, flexible spacing)
    content = content.replace(/^\*\*Content:\*\*\s*/im, '');
    // Also remove if it appears after newlines
    content = content.replace(/\n\*\*Content:\*\*\s*/gi, '\n');
    
    return content.trim();
  }

  /**
   * Check if streaming is supported
   */
  supportsStreaming(): boolean {
    // Gemini API supports streaming, but not implemented yet
    return false;
  }
}


