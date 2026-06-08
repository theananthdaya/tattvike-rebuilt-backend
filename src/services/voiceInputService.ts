export interface VoiceInputOptions {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  maxAlternatives?: number;
}

export interface VoiceInputResult {
  text: string;
  confidence: number;
  isFinal: boolean;
}

export interface VoiceInputError {
  type: 'not-supported' | 'permission-denied' | 'no-speech' | 'audio-capture' | 'network' | 'aborted' | 'service-not-allowed' | 'bad-grammar' | 'language-not-supported';
  message: string;
}

class VoiceInputService {
  private recognition: SpeechRecognition | null = null;
  private isSupported: boolean = false;

  constructor() {
    this.checkSupport();
  }

  private checkSupport(): void {
    this.isSupported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  }

  public isVoiceSupported(): boolean {
    return this.isSupported;
  }

  public startListening(
    onResult: (result: VoiceInputResult) => void,
    onError: (error: VoiceInputError) => void,
    onEnd: () => void,
    options: VoiceInputOptions = {}
  ): () => void {
    if (!this.isSupported) {
      onError({
        type: 'not-supported',
        message: 'Speech recognition is not supported in this browser'
      });
      return () => {};
    }

    try {
      // Initialize speech recognition
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();

      // Configure options
      this.recognition.lang = options.language || 'en-US';
      this.recognition.continuous = options.continuous || false;
      this.recognition.interimResults = options.interimResults || true;
      this.recognition.maxAlternatives = options.maxAlternatives || 1;

      // Set up event handlers
      this.recognition.onresult = (event: SpeechRecognitionEvent) => {
        const result = event.results[event.results.length - 1];
        if (result.isFinal) {
          const transcript = result[0].transcript;
          const confidence = result[0].confidence;
          
          onResult({
            text: transcript.trim(),
            confidence,
            isFinal: true
          });
        } else if (options.interimResults) {
          const transcript = result[0].transcript;
          const confidence = result[0].confidence;
          
          onResult({
            text: transcript.trim(),
            confidence,
            isFinal: false
          });
        }
      };

      this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        let errorType: VoiceInputError['type'] = 'audio-capture';
        let errorMessage = 'Speech recognition error occurred';

        switch (event.error) {
          case 'not-allowed':
            errorType = 'permission-denied';
            errorMessage = 'Microphone access denied. Please allow microphone access and try again.';
            break;
          case 'no-speech':
            errorType = 'no-speech';
            errorMessage = 'No speech detected. Please try speaking again.';
            break;
          case 'audio-capture':
            errorType = 'audio-capture';
            errorMessage = 'Audio capture failed. Please check your microphone.';
            break;
          case 'network':
            errorType = 'network';
            errorMessage = 'Network error occurred. Please check your connection.';
            break;
          case 'aborted':
            errorType = 'aborted';
            errorMessage = 'Speech recognition was aborted.';
            break;
          case 'service-not-allowed':
            errorType = 'service-not-allowed';
            errorMessage = 'Speech recognition service not allowed.';
            break;
          case 'bad-grammar':
            errorType = 'bad-grammar';
            errorMessage = 'Speech recognition grammar error.';
            break;
          case 'language-not-supported':
            errorType = 'language-not-supported';
            errorMessage = 'Language not supported for speech recognition.';
            break;
        }

        onError({
          type: errorType,
          message: errorMessage
        });
      };

      this.recognition.onend = () => {
        onEnd();
      };

      // Start listening
      this.recognition.start();

      // Return stop function
      return () => {
        this.stopListening();
      };
    } catch (error) {
      onError({
        type: 'not-supported',
        message: 'Failed to initialize speech recognition'
      });
      return () => {};
    }
  }

  public stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (error) {
        // Ignore errors when stopping
      }
    }
  }

  public abort(): void {
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch (error) {
        // Ignore errors when aborting
      }
    }
  }

  public getSupportedLanguages(): string[] {
    // Common languages supported by most browsers
    return [
      'en-US', 'en-GB', 'en-AU', 'en-CA',
      'es-ES', 'es-MX', 'fr-FR', 'fr-CA',
      'de-DE', 'it-IT', 'pt-BR', 'pt-PT',
      'ja-JP', 'ko-KR', 'zh-CN', 'zh-TW',
      'hi-IN', 'ar-SA', 'ru-RU'
    ];
  }
}

// Export singleton instance
export const voiceInputService = new VoiceInputService();

