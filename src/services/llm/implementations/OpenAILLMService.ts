import { LLMService, LLMResponse, LLMOptions } from '../interfaces/LLMService';
import { ChatMetadata } from '@/lib/types/uiModels';
import { ENV_CONFIG } from '@/config/generalChatConfig';
import { LLM_CONFIG } from '@/config/llmConfig';

/**
 * OpenAI LLM Service Implementation
 * Uses OpenAI's Chat Completions API for chat responses
 */
export class OpenAILLMService implements LLMService {
  private apiKey: string;
  private apiUrl: string;
  private model: string;
  private organizationId?: string;

  constructor(model?: string) {
    // Get API key from environment (overrides config default)
    this.apiKey = import.meta.env.VITE_OPENAI_API_KEY || ENV_CONFIG.OPENAI.API_KEY;
    // Get model from parameter, environment, or use config default
    this.model = model || import.meta.env.VITE_OPENAI_MODEL || LLM_CONFIG.DEFAULT_MODELS.openai;
    // Get organization ID from environment or use config default (optional)
    const orgId = import.meta.env.VITE_OPENAI_ORG_ID || ENV_CONFIG.OPENAI.ORGANIZATION_ID;
    this.organizationId = orgId || undefined;
    // Build API URL from config endpoint
    this.apiUrl = `${LLM_CONFIG.API_ENDPOINTS.OPENAI}/chat/completions`;
    
    if (!this.apiKey) {
      console.warn('[OpenAILLMService] VITE_OPENAI_API_KEY not found in environment variables');
    }
    
    console.log(`[OpenAILLMService] Using model: ${this.model}`);
    if (this.organizationId) {
      console.log(`[OpenAILLMService] Using organization ID: ${this.organizationId}`);
    }
  }

  /**
   * Generate a response from OpenAI API
   */
  async generateResponse(
    prompt: string,
    systemPrompt: string,
    options?: LLMOptions
  ): Promise<LLMResponse> {
    try {
      if (!this.apiKey) {
        throw new Error('OpenAI API key not configured');
      }

      // Build request payload for OpenAI Chat Completions API using configuration values
      const requestBody: any = {
        model: this.model,
        messages: [
          {
            role: 'system' as const,
            content: systemPrompt,
          },
          {
            role: 'user' as const,
            content: prompt,
          },
        ],
        temperature: LLM_CONFIG.GENERATION.TEMPERATURE,
        top_p: LLM_CONFIG.GENERATION.TOP_P,
        max_tokens: LLM_CONFIG.GENERATION.MAX_OUTPUT_TOKENS,
        // Note: OpenAI doesn't have top_k parameter, only top_p
      };

      // Add structured output if requested
      if (options?.structuredOutput?.responseSchema) {
        // OpenAI supports JSON schema mode (for newer models like gpt-4o, gpt-4-turbo)
        // For older models, fall back to json_object mode
        const supportsJsonSchema = this.model.includes('gpt-4o') || this.model.includes('gpt-4-turbo') || this.model.includes('gpt-4-1106');
        
        if (supportsJsonSchema) {
          requestBody.response_format = {
            type: 'json_schema',
            json_schema: {
              name: 'ai_recommendation_response',
              schema: options.structuredOutput.responseSchema,
              strict: true, // Enforce strict schema compliance
            },
          };
        } else {
          // Fallback to json_object mode for older models
          requestBody.response_format = {
            type: 'json_object',
          };
        }
      }

      // Build headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      };

      // Add organization ID if provided
      if (this.organizationId) {
        headers['OpenAI-Organization'] = this.organizationId;
      }

      // Make API call
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenAI API error: ${response.statusText} - ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      
      // Extract content from OpenAI response
      let content = data.choices?.[0]?.message?.content || '';
      
      if (!content) {
        throw new Error('No content in OpenAI API response');
      }

      // Handle structured output (JSON response)
      if (options?.structuredOutput?.responseSchema) {
        // For structured output, the response is directly JSON
        try {
          const parsedContent = typeof content === 'string' ? JSON.parse(content) : content;
          return {
            content: JSON.stringify(parsedContent), // Return as JSON string for consistency
            metadata: null, // Structured output doesn't include metadata
          };
        } catch (e) {
          // If parsing fails, try extracting from markdown code blocks
          const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) || content.match(/```\s*([\s\S]*?)\s*```/);
          if (jsonMatch) {
            const parsedContent = JSON.parse(jsonMatch[1].trim());
            return {
              content: JSON.stringify(parsedContent),
              metadata: null,
            };
          }
          throw new Error('Failed to parse structured JSON response');
        }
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
      console.error('[OpenAILLMService] Error generating response:', error);
      throw error;
    }
  }

  /**
   * Parse metadata from LLM response
   * Looks for JSON metadata block in the response
   * (Same format as Gemini for consistency)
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
      console.error('[OpenAILLMService] Error parsing metadata:', error);
      return null;
    }
  }

  /**
   * Extract clean content from response (remove metadata blocks)
   */
  private extractContent(response: string): string {
    // Remove metadata blocks
    let content = response.replace(/\*\*Metadata:\*\*\s*```json\s*[\s\S]*?\s*```/g, '');
    content = content.replace(/```json\s*[\s\S]*?\s*```/g, '');
    
    // Remove **Content:** prefix if present
    content = content.replace(/^\*\*Content:\*\*\s*/i, '');
    
    return content.trim();
  }

  /**
   * Check if streaming is supported
   */
  supportsStreaming(): boolean {
    // OpenAI API supports streaming, but not implemented yet
    return false;
  }
}

