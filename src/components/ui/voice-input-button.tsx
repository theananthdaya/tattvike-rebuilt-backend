import React from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { Button } from './button';
import { cn } from '@/lib/utils';
import { useVoiceInput } from '@/hooks/useVoiceInput';

interface VoiceInputButtonProps {
  onTranscript?: (text: string) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'ghost';
  disabled?: boolean;
  showTranscript?: boolean;
  autoSubmit?: boolean;
  fullWidth?: boolean;
  integrated?: boolean;
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
  onTranscript,
  className,
  size = 'md',
  variant = 'default',
  disabled = false,
  showTranscript = false,
  autoSubmit = false,
  fullWidth = false,
  integrated = false
}) => {
  const {
    isRecording,
    isSupported,
    transcript,
    confidence,
    startRecording,
    stopRecording,
    clearTranscript
  } = useVoiceInput();

  const handleVoiceInput = () => {
    if (isRecording) {
      stopRecording();
      if (transcript && onTranscript) {
        onTranscript(transcript);
        clearTranscript(); // Always clear after sending
      }
    } else {
      startRecording({
        language: 'en-US',
        continuous: false,
        interimResults: true,
        maxAlternatives: 1
      });
    }
  };

  // Handle transcript updates from the hook
  React.useEffect(() => {
    if (transcript && onTranscript && !isRecording) {
      // Only update transcript when not recording to prevent interference with user editing
      onTranscript(transcript);
      // Clear transcript after sending to prevent re-application
      clearTranscript();
    }
  }, [transcript, onTranscript, autoSubmit, clearTranscript, isRecording]);

  const isDisabled = disabled || !isSupported;

  // Size variants
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  if (!isSupported) {
    return null; // Don't render if not supported
  }

  return (
    <div className={cn(
      "flex flex-col gap-2",
      fullWidth ? "w-full items-stretch" : "items-center"
    )}>
      <Button
        type="button"
        variant={variant}
        size="icon"
        className={cn(
          sizeClasses[size],
          'relative transition-all duration-200',
          isRecording && 'animate-pulse bg-red-500 hover:bg-red-600 shadow-lg scale-110',
          isDisabled && 'opacity-50 cursor-not-allowed',
          className
        )}
        onClick={handleVoiceInput}
        disabled={isDisabled}
        aria-label={isRecording ? 'Stop voice recording' : 'Start voice recording'}
        aria-describedby={isRecording ? 'voice-recording-status' : undefined}
      >
        {isRecording ? (
          <div className="relative">
            {integrated ? (
              // ChatGPT-style sound waves for integrated mode
              <div className="flex items-center space-x-1">
                <div className="w-1 h-3 bg-red-500 rounded-full animate-bounce"></div>
                <div className="w-1 h-4 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-1 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-1 h-5 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                <div className="w-1 h-3 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            ) : (
              <>
                <MicOff className={cn(iconSizes[size], 'text-white')} />
                {/* Recording indicator */}
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-400 rounded-full animate-ping" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
              </>
            )}
          </div>
        ) : (
          <Mic className={cn(iconSizes[size])} />
        )}
      </Button>

      {/* Recording status - only show when not integrated */}
      {isRecording && !integrated && (
        <div
          id="voice-recording-status"
          className="text-sm text-center text-red-600 font-medium mb-2"
        >
          🎤 Listening...
        </div>
      )}

      {/* ChatGPT-style full-width recording indicator - only show when not integrated */}
      {isRecording && !integrated && (
        <div className="w-full max-w-md mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-red-700 font-medium">Listening...</span>
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            </div>
            <div className="flex items-center justify-center space-x-1">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        </div>
      )}

      {/* Transcript display - only show when not integrated */}
      {showTranscript && transcript && !integrated && (
        <div className="w-full max-w-xs">
          <div className="bg-gray-100 rounded-lg p-3 text-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 font-medium">Voice Input:</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">
                  {Math.round(confidence * 100)}% confidence
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearTranscript}
                  className="h-6 px-2 text-xs"
                >
                  Clear
                </Button>
              </div>
            </div>
            <p className="text-gray-800">{transcript}</p>
            {onTranscript && (
              <Button
                onClick={() => {
                  onTranscript(transcript);
                  clearTranscript();
                }}
                className="w-full mt-2 h-8 text-xs"
                size="sm"
              >
                Use This Text
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Confidence indicator - only show when not integrated and showTranscript is true */}
      {isRecording && confidence > 0 && !integrated && showTranscript && (
        <div className="w-full max-w-xs">
          <div className="bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${confidence * 100}%` }}
            />
          </div>
          <div className="text-xs text-center text-gray-500 mt-1">
            Confidence: {Math.round(confidence * 100)}%
          </div>
        </div>
      )}
    </div>
  );
};
