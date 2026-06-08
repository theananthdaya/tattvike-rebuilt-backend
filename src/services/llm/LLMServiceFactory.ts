import { LLMService } from './interfaces/LLMService';
import { GeminiLLMService } from './implementations/GeminiLLMService';
import { OpenAILLMService } from './implementations/OpenAILLMService';
import { LLM_CONFIG } from '@/config/llmConfig';

/**
 * Factory for creating LLM service instances
 * Supports functionality-specific provider and model selection
 */
export class LLMServiceFactory {
  private static instances: Map<string, LLMService> = new Map();

  /**
   * Get the configured LLM service instance for a specific functionality
   * @param provider Provider name ('gemini' | 'openai')
   * @param model Model name (e.g., 'gemini-1.5-flash', 'gpt-4o-mini')
   * @returns LLM service instance
   */
  static getService(provider: 'gemini' | 'openai', model: string): LLMService {
    // Create a unique key for this provider+model combination
    const instanceKey = `${provider}:${model}`;
    
    // Return cached instance if exists
    if (this.instances.has(instanceKey)) {
      return this.instances.get(instanceKey)!;
    }

    // Create new instance based on provider
    let instance: LLMService;
    
    switch (provider.toLowerCase()) {
      case 'gemini':
        instance = new GeminiLLMService(model);
        break;
      case 'openai':
        instance = new OpenAILLMService(model);
        break;
      // Future providers can be added here:
      // case 'anthropic':
      //   instance = new AnthropicLLMService(model);
      //   break;
      default:
        console.warn(`[LLMServiceFactory] Unknown provider: ${provider}, defaulting to Gemini`);
        instance = new GeminiLLMService(model);
    }

    // Cache the instance
    this.instances.set(instanceKey, instance);
    return instance;
  }

  /**
   * Reset all instances (useful for testing or provider switching)
   */
  static reset(): void {
    this.instances.clear();
  }
}


