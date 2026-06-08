import { useState, useCallback, useRef } from 'react';
import { voiceInputService, VoiceInputResult, VoiceInputError, VoiceInputOptions } from '@/services/voiceInputService';
import { useDeviceType } from './useDeviceType';
import { toast } from 'sonner';

export interface UseVoiceInputReturn {
  isRecording: boolean;
  isSupported: boolean;
  transcript: string;
  confidence: number;
  startRecording: (options?: VoiceInputOptions) => void;
  stopRecording: () => void;
  clearTranscript: () => void;
  error: VoiceInputError | null;
}

export const useVoiceInput = (): UseVoiceInputReturn => {
  const { capabilities } = useDeviceType();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState<VoiceInputError | null>(null);
  
  const stopRecordingRef = useRef<(() => void) | null>(null);
  const isSupported = capabilities.hasVoice && voiceInputService.isVoiceSupported();

  const clearTranscript = useCallback(() => {
    setTranscript('');
    setConfidence(0);
    setError(null);
  }, []);

  const startRecording = useCallback((options: VoiceInputOptions = {}) => {
    if (!isSupported) {
      toast.error('Voice input is not supported in this browser');
      return;
    }

    if (isRecording) {
      stopRecording();
      return;
    }

    clearTranscript();
    setIsRecording(true);
    setError(null);

    try {
      stopRecordingRef.current = voiceInputService.startListening(
        (result: VoiceInputResult) => {
          if (result.isFinal) {
            setTranscript(result.text);
            setConfidence(result.confidence);
            
            // Auto-stop after final result for better UX
            if (stopRecordingRef.current) {
              stopRecordingRef.current();
              stopRecordingRef.current = null;
            }
            setIsRecording(false);
          } else {
            // Show interim results
            setTranscript(result.text);
            setConfidence(result.confidence);
          }
        },
        (error: VoiceInputError) => {
          setError(error);
          setIsRecording(false);
          stopRecordingRef.current = null;
          
          // Show user-friendly error messages (suppress no-speech if it happens too quickly)
          // With continuous mode, no-speech errors are less common, but still possible
          switch (error.type) {
            case 'permission-denied':
              toast.error('Please allow microphone access to use voice input');
              break;
            case 'no-speech':
              // Only show error if we've been recording for a reasonable time
              // For now, always show it but make it less intrusive
              toast.error('No speech detected. Tap the microphone and speak clearly.', {
                duration: 3000
              });
              break;
            case 'audio-capture':
              toast.error('Microphone not working. Please check your device.');
              break;
            case 'network':
              toast.error('Network error. Please check your connection.');
              break;
            default:
              toast.error(error.message);
          }
        },
        () => {
          // Recording ended
          setIsRecording(false);
          stopRecordingRef.current = null;
        },
        options
      );
    } catch (err) {
      setIsRecording(false);
      setError({
        type: 'not-supported',
        message: 'Failed to start voice recording'
      });
      toast.error('Failed to start voice recording');
    }
  }, [isSupported, isRecording, clearTranscript]);

  const stopRecording = useCallback(() => {
    if (stopRecordingRef.current) {
      stopRecordingRef.current();
      stopRecordingRef.current = null;
    }
    voiceInputService.stopListening();
    setIsRecording(false);
  }, []);

  return {
    isRecording,
    isSupported,
    transcript,
    confidence,
    startRecording,
    stopRecording,
    clearTranscript,
    error
  };
};

